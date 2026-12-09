<?php
/**
 * This implements a special built-in payment plugin id=pay.
 * @since 4.0.0
 */
class waPayPayment extends waPayment implements waIPayment, waIPaymentMultipleOptions, waIPaymentImage, waIPaymentRefund, waIPaymentStatePolling, waIPaymentCapture, waIPaymentCancel, waIPaymentFiscalize
{
    public function supportedOperations()
    {
        return [
            self::OPERATION_AUTH_CAPTURE,
            self::OPERATION_AUTH_ONLY,
            self::OPERATION_CHECK,
            self::OPERATION_CAPTURE,
            self::OPERATION_REFUND,
            self::OPERATION_CANCEL,
            self::OPERATION_CANCEL_PENDING,
        ];
    }

    /** Called by waSystemPlugin */
    protected static function waPayPluginInfo()
    {
        $result = [];
        $installer_zone = self::getGeoZone();
        switch ($installer_zone) {
            case 'ru':
                $result = [
                    'name' => 'СБП или картой',
                    'description' => 'Мгновенная онлайн-оплата по QR-коду СБП или банковской картой.',
                ];
                break;
        }

        return $result + [
            'name'                => 'Webasyst Pay',
            'description'         => '',
            'icon'                => [
                48 => wa()->getRootUrl().'wa-content/img/payment/sbp.svg?1',
                24 => wa()->getRootUrl().'wa-content/img/payment/sbp.svg?2',
                16 => wa()->getRootUrl().'wa-content/img/payment/sbp.svg?3',
            ],
            'logo'                => wa()->getRootUrl().'wa-content/img/payment/sbp.svg?4',
            'img'                 => wa()->getRootUrl().'wa-content/img/payment/spb.svg?5',
            'version'             => wa()->getVersion('webasyst'),
            'vendor'              => 'webasyst',
            'type'                => waPayment::TYPE_CARD,
            'fractional_quantity' => true,
            'stock_units'         => true,
            'partial_refund'      => true,
            //'partial_capture'     => false,
        ];
    }

    // same as lib/config/settings.php in normal payment plugin
    protected function config()
    {
        if ($this->config === null) {
            $this->config = [

                // this selector will be hidden in DOM by JS and replaced with custom tabs
                'provider' => [
                    'value'        => 'empty',
                    'title'        => 'Шлюз',
                    'description'  => '',
                    'control_type' => waHtmlControl::SELECT,
                    'options'      => [
                        ['value' => 'tbank', 'title' => 'Т-Банк'],
                        ['value' => 'yookassa', 'title' => 'ЮКасса'],
//                        ['value' => 'tochka', 'title' => 'Точка'],
                        ['value' => 'vtb', 'title' => 'ВТБ (бета)'],
//                        ['value' => 'alfa', 'title' => 'Альфа-Банк'],
//                        ['value' => 'sber', 'title' => 'Сбербанк'],
                        ['value' => 'empty', 'title' => 'Выберу позже'],
                    ],
                ],

                //
                // Fields for provider='yookassa'
                //
                'shop_id' => [
                    'value'        => '',
                    'title'        => 'Идентификатор магазина',
                    'description'  => 'Выдается ЮКассой после подключения.',
                    'control_type' => waHtmlControl::INPUT,
                    'class'        => ['field-provider-specific', 'provider-yookassa', 'required'],
                ],
                'shop_password' => [
                    'value'        => '',
                    'title'        => 'Секретный ключ',
                    'control_type' => waHtmlControl::PASSWORD,
                    'class'        => ['field-provider-specific', 'provider-yookassa', 'required'],
                    'description'  => <<<HTML
<span class="js-yandexkassa-registration-link" style="background-color: #e3ffc8; display: block; margin: 10px 0; padding: 10px 15px; font-weight: normal; font-size: 14px;color: black; width: 80%; border-radius: 8px;">
Подключаясь к ЮКассе <a href="https://www.webasyst.ru/my/ajax/?action=campain&hash=f799812face0b887237ea5609bd49a7fef" target="_blank" style="color: #09f;"><b>через Webasyst по этой ссылке</b></a>, вы получаете <b>премиум-тариф со ставками от&nbsp;2,8%</b> на 3&nbsp;месяца.
</span>
<span class="js-yandexkassa-registration-link" style="font-weight: normal; font-size: 14px;color: black;">
Чтобы получить shopID и ключ, <a href="https://www.webasyst.ru/my/ajax/?action=campain&hash=f799812face0b887237ea5609bd49a7fef" target="_blank">отправьте заявку на подключение</a>.
</span>
<br><br>
HTML
                ],
                'receipt' => [
                    'value'        => '',
                    'title'        => 'Фискализация чеков',
                    'description'  => 'Если включено, то этот способ оплаты доступен только в следующих случаях:'
            .'<br>'
            .'— либо к позициям заказа и стоимости доставки не применяются налоги;'
            .'<br>'
            .'— либо размер налога составляет 0%, 5%, 7%, 10%, 20% или 22% и <em>включен</em> в стоимость позиций заказа и в стоимость доставки.',
                    'control_type' => waHtmlControl::CHECKBOX,
                    'class'        => ['field-provider-specific', 'provider-yookassa'],
                ],
                'payment_subject_type_product' => [
                    'value'        => 'commodity',
                    'title'        => 'Предмет расчета в чеках для товаров',
                    'description'  => 'Категория ваших товаров в чеке — для передачи в налоговую инспекцию.',
                    'control_type' => waHtmlControl::SELECT,
                    'options'      => array_map(function($value) {
                        return ['value' => $value, 'title' => $value];
                    }, $this->getTbankProductTypes()),
                    'class'        => ['field-provider-specific', 'provider-yookassa'],
                ],
                'payment_subject_type_service' => [
                    'value'        => 'service',
                    'title'        => 'Предмет расчета в чеках для услуг',
                    'description'  => 'Категория ваших услуг для товаров в чеке — для передачи в налоговую инспекцию.',
                    'control_type' => waHtmlControl::SELECT,
                    'options'      => array_map(function($value) {
                        return ['value' => $value, 'title' => $value];
                    }, $this->getTbankProductTypes()),
                    'class'        => ['field-provider-specific', 'provider-yookassa'],
                ],
                'payment_subject_type_shipping' => [
                    'value'        => 'service',
                    'title'        => 'Предмет расчета в чеках для доставки',
                    'description'  => 'Категория услуги по доставке заказа в чеке — для передачи в налоговую инспекцию.',
                    'control_type' => waHtmlControl::SELECT,
                    'options'      => array_map(function($value) {
                        return ['value' => $value, 'title' => $value];
                    }, $this->getTbankProductTypes()),
                    'class'        => ['field-provider-specific', 'provider-yookassa'],
                ],
                'payment_method_type' => [
                    'value'        => 'full_payment',
                    'title'        => 'Признак способа расчета в чеках',
                    'description'  => 'Категория способа оплаты всех позиций в чеке — для передачи в налоговую инспекцию.',
                    'control_type' => waHtmlControl::SELECT,
                    'options'      => array_map(function($value) {
                        return ['value' => $value, 'title' => $value];
                    }, $this->getPaymentMethodTypes()),
                    'class'        => ['field-provider-specific', 'provider-yookassa'],
                ],
                'finalization_receipt' => array(
                    'value'        => '',
                    'title'        => 'Закрывающий чек',
                    'description'  => 'Если выше в настройке «Признак способа расчёта в чеках» выбран <em>не полный расчёт</em> (например, предоплата), то по закону может дополнительно потребоваться пробитие <em>закрывающего чека</em>. Выберите «Пробивать закрывающий чек», если хотите, чтобы за это отвечал данный плагин оплаты.',
                    'control_type' => waHtmlControl::SELECT,
                    'options'      => array(
                        ''    => 'Без закрывающего чека',
                        '1' => 'Пробивать закрывающий чек',
                    ),
                    'class'        => ['field-provider-specific', 'provider-yookassa'],
                ),
                'taxes' => [
                    'value'        => 'no',
                    'title'        => 'Передача ставок НДС',
                    'description'  => 'Если ваша организация работает по ОСН, выберите вариант «Передавать ставки НДС по каждой позиции».<br>
Ставка НДС может быть равна 0%, 5%, 7%, 10%, 20% или 22%. В настройках налогов в приложении выберите, чтобы НДС был включен в цену товара.<br>
Если вы работаете по другой системе налогообложения, выберите «НДС не облагается».',
                    'control_type' => waHtmlControl::SELECT,
                    'options'      => [
                        ['value' => 'no', 'title' => 'НДС не облагается'],
                        ['value' => 'map', 'title' => 'Передавать ставки НДС по каждой позиции'],
                    ],
                    'class'        => ['field-provider-specific', 'provider-yookassa'],
                ],
                'tax_system_code' => [
                    'value'        => '0',
                    'title'        => 'Код системы налогообложения',
                    'description'  => 'Параметр <code>taxSystem</code>. Выберите нужное значение, только если вы используете несколько систем налогообложения.
В остальных случаях оставьте вариант «Не передавать».',
                    'control_type' => waHtmlControl::SELECT,
                    'options'      => [
                        ['value' => '0', 'title' => 'Не передавать'],
                        ['value' => '1', 'title' => 'Общая СН'],
                        ['value' => '2', 'title' => 'Упрощенная СН (доходы)'],
                        ['value' => '3', 'title' => 'Упрощенная СН (доходы минус расходы)'],
                        ['value' => '4', 'title' => 'Единый налог на вмененный доход'],
                        ['value' => '5', 'title' => 'Единый сельскохозяйственный налог'],
                        ['value' => '6', 'title' => 'Патентная СН'],
                    ],
                    'class'        => ['field-provider-specific', 'provider-yookassa'],
                ],
                'payment_ffd_yookassa' => [
                    'value'        => '1.2',
                    'title'        => 'Версия ФФД',
                    'description'  => 'Должна совпадать с версией в настройках ОФД.',
                    'control_type' => waHtmlControl::SELECT,
                    'options'      => [
                        ['value' => '1.05', 'title' => '1.05'],
                        ['value' => '1.2', 'title' => '1.2'],
                    ],
                    'class'        => ['field-provider-specific', 'provider-yookassa'],
                ],
                'merchant_currency' => [
                    'value'        => 'RUB',
                    'title'        => 'Валюта',
                    'description'  => 'Прием платежей по СБП и картам российских банков возможен только для заказов в рублях.',
                    'control_type' => waHtmlControl::SELECT,
                    'options'      => [
                        ['value' => 'RUB', 'title' => 'RUB'],
                        ['value' => 'USD', 'title' => 'USD'],
                        ['value' => 'EUR', 'title' => 'EUR'],
                    ],
                    'class'        => ['field-provider-specific', 'provider-yookassa'],
                ],
                'manual_capture' => [
                    'value'        => '',
                    'title'        => 'Двухстадийная оплата картами',
                    'description'  => 'К оплате через СБП не применяется.',
                    'control_type' => waHtmlControl::CHECKBOX,
                    'class'        => ['field-provider-specific', 'provider-yookassa'],
                ],
                'wa_callback_url' => [
                    'value'       => '',
                    'title'       => 'HTTP-уведомления',
                    'description' => 'URL для уведомлений.<br><strong>Скопируйте и сохраните этот адрес в личном кабинете на сайте «ЮKassa».</strong>',
                    'class'        => ['long', 'field-provider-specific', 'provider-yookassa'],
                    'control_type' => waHtmlControl::INPUT,
                ],
                'wa_callback_url_help' => [
                    'value'        => '',
                    'title'        => 'Входящие уведомления',
                    'description'  => '<p>Отметьте эти события в личном кабинете на сайте «ЮKassa», чтобы автоматически получать актуальную информацию о состоянии платежей:<p>
                        <ul>
                            <li><code>payment.succeeded</code> — платеж перешел в статус <i>succeeded</i>
                            <li><code>payment.waiting_for_capture</code> — платеж перешел в статус <i>waiting_for_capture</i>
                            <li><code>payment.canceled</code> — платеж перешел в статус <i>canceled</i>
                            <li><code>refund.succeeded</code> — возврат перешел в статус <i>succeeded</i>
                        </ul>',
                    'control_type' => waHtmlControl::HELP,
                    'class'        => ['field-provider-specific', 'provider-yookassa'],
                ],

                //
                // Fields for provider='tbank'
                //

                'terminal_key' => [
                    'value'        => '',
                    'title'        => 'Terminal ID',
                    'description'  => 'Выдается Т-Кассой после подключения.',
                    'control_type' => waHtmlControl::INPUT,
                    'class'        => ['field-provider-specific', 'provider-tbank', 'required'],
                ],
                'terminal_password' => [
                    'value'        => '',
                    'title'        => 'Пароль',
                    'control_type' => waHtmlControl::PASSWORD,
                    'class'        => ['field-provider-specific', 'provider-tbank', 'required'],
                    'description'  => <<<HTML
<span class="js-tkassa-registration-link" style="background-color: #e3ffc8; display: block; margin: 10px 0; padding: 10px 15px; font-weight: normal; font-size: 14px;color: black; width: 80%; border-radius: 8px;">
Подключайтесь к Т-Кассе <b><a href="https://www.tbank.ru/kassa/?utm_source=partners_sme&utm_medium=prt.utl&utm_campaign=business.int_acquiring.5-3AKNBMR5&partnerId=5-3AKNBMR5&agentId=1-5UKK6AD&agentSsoId=716fa180-4245-46d4-bff0-eb2926d52c32" target="_blank" style="color: #09f;">через Webasyst по этой ссылке</a> и получите ставку 2,7% с дальнейшим понижением</b>. Данные для заполнения Terminal ID и пароля будут выданы сразу после подключения.
</span>
HTML
                ],
                'currency_id' => [
                    'value'        => 'RUB',
                    'title'        => 'Валюта',
                    'description'  => 'Прием платежей по СБП и картам российских банков возможен только для заказов в рублях.',
                    'control_type' => waHtmlControl::SELECT,
                    'options'      => [
                        ['value' => 'RUB', 'title' => 'RUB'],
                    ],
                    'class'        => ['field-provider-specific', 'provider-tbank'],
                ],
                'two_steps' => [
                    'value'        => '',
                    'title'        => 'Двухстадийная оплата картами',
                    'description'  => 'К оплате через СБП не применяется.',
                    'control_type' => waHtmlControl::CHECKBOX,
                    'class'        => ['field-provider-specific', 'provider-tbank'],
                ],
                'check_data_tax' => [
                    'value'        => '',
                    'title'        => 'Фискализация чеков',
                    'description'  => 'Если включено, то этот способ оплаты доступен только в следующих случаях:'
            .'<br>'
            .'— либо к позициям заказа и стоимости доставки не применяются налоги;'
            .'<br>'
            .'— либо размер налога составляет 0%, 5%, 7%, 10%, 20% или 22% и <em>включен</em> в стоимость позиций заказа и в стоимость доставки.',
                    'control_type' => waHtmlControl::CHECKBOX,
                    'class'        => ['field-provider-specific', 'provider-tbank'],
                ],
                'taxation' => [
                    'value'        => '0',
                    'title'        => 'Тип налогообложения',
                    'description'  => '',
                    'control_type' => waHtmlControl::SELECT,
                    'options'      => [
                        ['value' => 'osn', 'title' => 'Общая СН'],
                        ['value' => 'usn_income', 'title' => 'Упрощенная СН (доходы)'],
                        ['value' => 'usn_income_outcome', 'title' => 'Упрощенная СН (доходы минус расходы)'],
                        ['value' => 'envd', 'title' => 'Единый налог на вмененный доход'],
                        ['value' => 'esn', 'title' => 'Единый сельскохозяйственный налог'],
                        ['value' => 'patent', 'title' => 'Патентная СН'],
                    ],
                    'class'        => ['field-provider-specific', 'provider-tbank'],
                ],
                'payment_object_type_product' => [
                    'value'        => 'commodity',
                    'title'        => 'Предмет расчета в чеках для товаров',
                    'description'  => 'Категория ваших товаров в чеке — для передачи в налоговую инспекцию.',
                    'control_type' => waHtmlControl::SELECT,
                    'options'      => array_map(function($value) {
                        return ['value' => $value, 'title' => $value];
                    }, $this->getTbankProductTypes()),
                    'class'        => ['field-provider-specific', 'provider-tbank'],
                ],
                'payment_object_type_service' => [
                    'value'        => 'service',
                    'title'        => 'Предмет расчета в чеках для услуг',
                    'description'  => 'Категория ваших услуг для товаров в чеке — для передачи в налоговую инспекцию.',
                    'control_type' => waHtmlControl::SELECT,
                    'options'      => array_map(function($value) {
                        return ['value' => $value, 'title' => $value];
                    }, $this->getTbankProductTypes()),
                    'class'        => ['field-provider-specific', 'provider-tbank'],
                ],
                'payment_object_type_shipping' => [
                    'value'        => 'service',
                    'title'        => 'Предмет расчета в чеках для доставки',
                    'description'  => 'Категория услуги по доставке заказа в чеке — для передачи в налоговую инспекцию.',
                    'control_type' => waHtmlControl::SELECT,
                    'options'      => array_map(function($value) {
                        return ['value' => $value, 'title' => $value];
                    }, $this->getTbankProductTypes()),
                    'class'        => ['field-provider-specific', 'provider-tbank'],
                ],
                'payment_method_type_tbank' => [
                    'value'        => 'full_payment',
                    'title'        => 'Признак способа расчета в чеках',
                    'description'  => 'Категория способа оплаты всех позиций в чеке — для передачи в налоговую инспекцию',
                    'control_type' => waHtmlControl::SELECT,
                    'options'      => array_map(function($value) {
                        return ['value' => $value, 'title' => $value];
                    }, $this->getPaymentMethodTypes()),
                    'class'        => ['field-provider-specific', 'provider-tbank'],
                ],
                'finalization_receipt_tbank' => array(
                    'value'        => '',
                    'title'        => 'Закрывающий чек',
                    'description'  => 'Если выше в настройке «Признак способа расчета в чеках» выбран <em>не полный расчет</em> (например, предоплата), то по закону может дополнительно потребоваться пробитие <em>закрывающего чека</em>. Выберите «Пробивать закрывающий чек», если хотите, чтобы за это отвечал данный плагин оплаты.',
                    'control_type' => waHtmlControl::SELECT,
                    'options'      => array(
                        ''    => 'Без закрывающего чека',
                        '1' => 'Пробивать закрывающий чек',
                    ),
                    'class'        => ['field-provider-specific', 'provider-tbank'],
                ),
                'payment_ffd' => [
                    'value'        => '1.2',
                    'title'        => 'Версия ФФД',
                    'description'  => 'Должна совпадать с версией в настройках ОФД.',
                    'control_type' => waHtmlControl::SELECT,
                    'options'      => [
                        ['value' => '1.05', 'title' => '1.05'],
                        ['value' => '1.2', 'title' => '1.2'],
                    ],
                    'class'        => ['field-provider-specific', 'provider-tbank'],
                ],
                'payment_language' => [
                    'value'        => 'ru',
                    'title'        => 'Язык платежной формы',
                    'description'  => '',
                    'control_type' => waHtmlControl::SELECT,
                    'options'      => [
                        ['value' => 'ru', 'title' => 'Русский'],
                        ['value' => 'en', 'title' => 'Английский'],
                    ],
                    'class'        => ['field-provider-specific', 'provider-tbank'],
                ],
                /*'testmode' => [
                    'value'        => '',
                    'title'        => 'Тестовый режим',
                    'description'  => 'Только для тестирования по старой схеме через платежный шлюз <em>https://rest-api-test.tinkoff.ru/rest/</em>.',
                    'control_type' => waHtmlControl::CHECKBOX,
                    'class'        => ['field-provider-specific', 'provider-tbank'],
                ],*/

                //
                // Fields for provider='tochka'
                //
                'tochka_cyclops_private_key' => [
                    'value'        => '',
                    'title'        => 'Приватный ключ',
                    'description'  => 'Приватный RSA-ключ в формате PEM для подписи запросов Cyclops.',
                    'control_type' => waHtmlControl::TEXTAREA,
                    'class'        => ['field-provider-specific', 'provider-tochka', 'required'],
                ],
                'tochka_cyclops_thumbprint' => [
                    'value'        => '',
                    'title'        => 'Отпечаток ключа',
                    'description'  => 'Отпечаток ключа для заголовка <code>sign-thumbprint</code> (hex без двоеточий).',
                    'control_type' => waHtmlControl::INPUT,
                    'class'        => ['field-provider-specific', 'provider-tochka', 'required'],
                ],
                'tochka_cyclops_system' => [
                    'value'        => '',
                    'title'        => 'Идентификатор площадки',
                    'description'  => 'Идентификатор площадки для заголовка <code>sign-system</code>.',
                    'control_type' => waHtmlControl::INPUT,
                    'class'        => ['field-provider-specific', 'provider-tochka', 'required'],
                ],
                'tochka_cyclops_nominal_code' => [
                    'value'        => '',
                    'title'        => 'Номер номинального счёта',
                    'description'  => '20 цифр. Необязателен: если не указан, используется счёт по умолчанию.',
                    'control_type' => waHtmlControl::INPUT,
                    'class'        => ['field-provider-specific', 'provider-tochka'],
                ],
                'tochka_cyclops_nominal_bic' => [
                    'value'        => '',
                    'title'        => 'БИК номинального счёта',
                    'description'  => '9 цифр. Необязателен.',
                    'control_type' => waHtmlControl::INPUT,
                    'class'        => ['field-provider-specific', 'provider-tochka'],
                ],
                'tochka_cyclops_merchant_id' => [
                    'value'        => '',
                    'title'        => 'Идентификатор мерчанта',
                    'description'  => 'Необязательный параметр <code>merchant_id</code> метода генерации QR-кода.',
                    'control_type' => waHtmlControl::INPUT,
                    'class'        => ['field-provider-specific', 'provider-tochka'],
                ],
                'tochka_cyclops_qr_width' => [
                    'value'        => '300',
                    'title'        => 'Ширина QR-кода',
                    'description'  => 'От 1 до 1500 пикселей. По умолчанию <code>300</code>.',
                    'control_type' => waHtmlControl::INPUT,
                    'class'        => ['field-provider-specific', 'provider-tochka'],
                ],
                'tochka_cyclops_qr_height' => [
                    'value'        => '300',
                    'title'        => 'Высота QR-кода',
                    'description'  => 'От 1 до 1500 пикселей. По умолчанию <code>300</code>.',
                    'control_type' => waHtmlControl::INPUT,
                    'class'        => ['field-provider-specific', 'provider-tochka'],
                ],
                'tochka_redirect_ttl' => [
                    'value'        => '1440',
                    'title'        => 'Время жизни QR-кода',
                    'description'  => 'Локальный TTL для проверки статуса. По умолчанию <code>1440</code> минут (24 часа).',
                    'control_type' => waHtmlControl::INPUT,
                    'class'        => ['field-provider-specific', 'provider-tochka'],
                ],
                'tochka_fee_percent' => [
                    'value'        => '0',
                    'title'        => 'Комиссия провайдера (%)',
                    'description'  => 'Ставка комиссии СБП в процентах для расчёта суммы комиссии.',
                    'control_type' => waHtmlControl::INPUT,
                    'class'        => ['field-provider-specific', 'provider-tochka'],
                ],
                'tochka_test_mode' => [
                    'value'        => '',
                    'title'        => 'Тестовый режим',
                    'description'  => 'Переключает запросы на тестовый слой <code>pre.tochka.com</code> и включает подробное логирование.',
                    'control_type' => waHtmlControl::CHECKBOX,
                    'class'        => ['field-provider-specific', 'provider-tochka'],
                ],

                //
                // Fields for provider='vtb'
                //
                'vtb_sbp_merchant_authorization' => [
                    'value'        => '',
                    'title'        => 'Merchant-Authorization',
                    'description'  => 'Значение заголовка Merchant-Authorization, выданное ВТБ для SBP Gateway.',
                    'control_type' => waHtmlControl::PASSWORD,
                    'class'        => ['field-provider-specific', 'provider-vtb', 'required'],
                ],
                'vtb_sbp_client_id' => [
                    'value'        => '',
                    'title'        => 'Client ID',
                    'description'  => 'client_id SBP Gateway, выданный ВТБ.',
                    'control_type' => waHtmlControl::INPUT,
                    'class'        => ['field-provider-specific', 'provider-vtb', 'required'],
                ],
                'vtb_client_secret' => [
                    'value'        => '',
                    'title'        => 'Client Secret',
                    'description'  => 'client_secret для OAuth2 Client Credentials.',
                    'control_type' => waHtmlControl::PASSWORD,
                    'class'        => ['field-provider-specific', 'provider-vtb', 'required'],
                ],
                'vtb_redirect_ttl' => [
                    'value'        => '1440',
                    'title'        => 'Время жизни QR-кода',
                    'description'  => 'По умолчанию <code>1440</code> минут (24 часа).',
                    'control_type' => waHtmlControl::INPUT,
                    'class'        => ['field-provider-specific', 'provider-vtb'],
                ],
                'vtb_fee_percent' => [
                    'value'        => '0',
                    'title'        => 'Комиссия провайдера (%)',
                    'description'  => 'Ставка комиссии СБП в процентах для расчёта суммы комиссии.',
                    'control_type' => waHtmlControl::INPUT,
                    'class'        => ['field-provider-specific', 'provider-vtb'],
                ],
                'vtb_test_mode' => [
                    'value'        => '',
                    'title'        => 'Тестовый режим',
                    'description'  => 'Переключает запросы на песочницу SBP Gateway и включает подробное логирование.',
                    'control_type' => waHtmlControl::CHECKBOX,
                    'class'        => ['field-provider-specific', 'provider-vtb'],
                ],
                'vtb_verify_ssl' => [
                    'value'        => '',
                    'title'        => 'Проверять TLS-сертификат',
                    'description'  => 'Включайте, если в системе установлен корневой сертификат Минцифры.',
                    'control_type' => waHtmlControl::CHECKBOX,
                    'class'        => ['field-provider-specific', 'provider-vtb'],
                ],

                //
                // Fields for provider='alfa'
                //
                'alfa_username' => [
                    'value'        => '',
                    'title'        => 'Логин API-пользователя',
                    'description'  => 'Логин учётной записи API продавца, выданный Альфа-Банком при подключении интернет-эквайринга.',
                    'control_type' => waHtmlControl::INPUT,
                    'class'        => ['field-provider-specific', 'provider-alfa', 'required'],
                ],
                'alfa_password' => [
                    'value'        => '',
                    'title'        => 'Пароль API-пользователя',
                    'description'  => 'Пароль учётной записи API продавца. Для СБП рекомендуется указывать логин и пароль; открытый токен используется, только если пароль не задан.',
                    'control_type' => waHtmlControl::PASSWORD,
                    'class'        => ['field-provider-specific', 'provider-alfa', 'required'],
                ],
                'alfa_token' => [
                    'value'        => '',
                    'title'        => 'Открытый токен',
                    'description'  => 'Необязательно. Используется, если не указан пароль.',
                    'control_type' => waHtmlControl::PASSWORD,
                    'class'        => ['field-provider-specific', 'provider-alfa'],
                ],
                'alfa_two_steps' => [
                    'value'        => '',
                    'title'        => 'Двухстадийная оплата картами',
                    'description'  => 'К оплате через СБП не применяется.',
                    'control_type' => waHtmlControl::CHECKBOX,
                    'class'        => ['field-provider-specific', 'provider-alfa'],
                ],
                'alfa_check_data_tax' => [
                    'value'        => '',
                    'title'        => 'Фискализация чеков',
                    'description'  => 'Если включено, то этот способ оплаты доступен только в следующих случаях:'
            .'<br>'
            .'— либо к позициям заказа и стоимости доставки не применяются налоги;'
            .'<br>'
            .'— либо размер налога составляет 0%, 5%, 7%, 10%, 20% или 22% и <em>включен</em> в стоимость позиций заказа и в стоимость доставки.',
                    'control_type' => waHtmlControl::CHECKBOX,
                    'class'        => ['field-provider-specific', 'provider-alfa'],
                ],
                'alfa_tax_system' => [
                    'value'        => '0',
                    'title'        => 'Система налогообложения',
                    'description'  => 'Параметр <code>taxSystem</code> для чеков 54-ФЗ.',
                    'control_type' => waHtmlControl::SELECT,
                    'class'        => ['field-provider-specific', 'provider-alfa'],
                    'options'      => [
                        ['value' => '0', 'title' => 'Общая СН'],
                        ['value' => '1', 'title' => 'Упрощённая СН: доходы'],
                        ['value' => '2', 'title' => 'Упрощённая СН: доходы минус расходы'],
                        ['value' => '3', 'title' => 'Единый налог на вменённый доход'],
                        ['value' => '4', 'title' => 'Единый сельскохозяйственный налог'],
                        ['value' => '5', 'title' => 'Патентная СН'],
                    ],
                ],
                'alfa_redirect_ttl' => [
                    'value'        => '1440',
                    'title'        => 'Время жизни ссылки и QR-кода',
                    'description'  => 'По умолчанию <code>1440</code> минут (24 часа).',
                    'control_type' => waHtmlControl::INPUT,
                    'class'        => ['field-provider-specific', 'provider-alfa'],
                ],
                'alfa_language' => [
                    'value'        => 'ru',
                    'title'        => 'Язык платёжной формы',
                    'description'  => '',
                    'control_type' => waHtmlControl::SELECT,
                    'options'      => [
                        ['value' => 'ru', 'title' => 'Русский'],
                        ['value' => 'en', 'title' => 'Английский'],
                    ],
                    'class'        => ['field-provider-specific', 'provider-alfa'],
                ],
                'alfa_fee_percent' => [
                    'value'        => '0',
                    'title'        => 'Комиссия провайдера (%)',
                    'description'  => 'Ставка комиссии эквайринга или СБП в процентах для расчёта суммы комиссии.',
                    'control_type' => waHtmlControl::INPUT,
                    'class'        => ['field-provider-specific', 'provider-alfa'],
                ],
                'alfa_test_mode' => [
                    'value'        => '',
                    'title'        => 'Тестовый режим',
                    'description'  => 'Переключает запросы на песочницу Альфа-Банка (<code>alfa.rbsuat.com</code>) и включает подробное логирование.',
                    'control_type' => waHtmlControl::CHECKBOX,
                    'class'        => ['field-provider-specific', 'provider-alfa'],
                ],
                'alfa_verify_ssl' => [
                    'value'        => '1',
                    'title'        => 'Проверять TLS-сертификат',
                    'description'  => 'Проверять TLS-сертификат платёжного шлюза. Отключайте только при отсутствии актуальных корневых сертификатов в системе.',
                    'control_type' => waHtmlControl::SELECT,
                    'options'      => [
                        ['value' => '1', 'title' => 'Да'],
                        ['value' => '0', 'title' => 'Нет'],
                    ],
                    'class'        => ['field-provider-specific', 'provider-alfa'],
                ],
                'alfa_callback_secret' => [
                    'value'        => '',
                    'title'        => 'Секрет для проверки уведомлений',
                    'description'  => 'Секрет для проверки checksum callback-уведомлений (HMAC-SHA256). Оставьте пустым, если банк не присылает checksum.',
                    'control_type' => waHtmlControl::PASSWORD,
                    'class'        => ['field-provider-specific', 'provider-alfa'],
                ],

                //
                // Fields for provider='sber'
                //
                'sber_username' => [
                    'value'        => '',
                    'title'        => 'Логин API-пользователя',
                    'description'  => 'Логин учётной записи API продавца, выданный Сбербанком для ecom API платёжного шлюза.',
                    'control_type' => waHtmlControl::INPUT,
                    'class'        => ['field-provider-specific', 'provider-sber', 'required'],
                ],
                'sber_password' => [
                    'value'        => '',
                    'title'        => 'Пароль API-пользователя',
                    'description'  => 'Пароль учётной записи API продавца. ecom API использует только логин и пароль, открытый токен не поддерживается.',
                    'control_type' => waHtmlControl::PASSWORD,
                    'class'        => ['field-provider-specific', 'provider-sber', 'required'],
                ],
                'sber_two_steps' => [
                    'value'        => '',
                    'title'        => 'Двухстадийная оплата картами',
                    'description'  => 'К оплате через СБП не применяется.',
                    'control_type' => waHtmlControl::CHECKBOX,
                    'class'        => ['field-provider-specific', 'provider-sber'],
                ],
                'sber_check_data_tax' => [
                    'value'        => '',
                    'title'        => 'Фискализация чеков',
                    'description'  => 'Передавать orderBundle для формирования чеков 54-ФЗ. Для включения нужны данные компании (e-mail и ИНН), СНО, а также e-mail или телефон покупателя.',
                    'control_type' => waHtmlControl::CHECKBOX,
                    'class'        => ['field-provider-specific', 'provider-sber'],
                ],
                'sber_tax_system' => [
                    'value'        => '0',
                    'title'        => 'Система налогообложения',
                    'description'  => 'Используется для поля <code>company.sno</code> в чеке. В ecom API нет отдельного параметра <code>taxSystem</code>; ЕНВД не поддерживается.',
                    'control_type' => waHtmlControl::SELECT,
                    'class'        => ['field-provider-specific', 'provider-sber'],
                    'options'      => [
                        ['value' => '0', 'title' => 'Общая СН'],
                        ['value' => '1', 'title' => 'Упрощённая СН: доходы'],
                        ['value' => '2', 'title' => 'Упрощённая СН: доходы минус расходы'],
                        ['value' => '4', 'title' => 'Единый сельскохозяйственный налог'],
                        ['value' => '5', 'title' => 'Патентная СН'],
                    ],
                ],
                'sber_company_sno' => [
                    'value'        => '',
                    'title'        => 'СНО для чеков (необязательно)',
                    'description'  => 'Строковый код СНО ecom API: <code>osn</code>, <code>usn_income</code>, <code>usn_income_outcome</code>, <code>esn</code>, <code>patent</code>. Если не указан, используется значение из «Система налогообложения».',
                    'control_type' => waHtmlControl::SELECT,
                    'class'        => ['field-provider-specific', 'provider-sber'],
                    'options'      => [
                        ['value' => '', 'title' => 'Из «Система налогообложения»'],
                        ['value' => 'osn', 'title' => 'osn'],
                        ['value' => 'usn_income', 'title' => 'usn_income'],
                        ['value' => 'usn_income_outcome', 'title' => 'usn_income_outcome'],
                        ['value' => 'esn', 'title' => 'esn'],
                        ['value' => 'patent', 'title' => 'patent'],
                    ],
                ],
                'sber_company_email' => [
                    'value'        => '',
                    'title'        => 'E-mail компании для чеков',
                    'description'  => 'Тег ФФД 1117. Обязателен при включённой фискализации.',
                    'control_type' => waHtmlControl::INPUT,
                    'class'        => ['field-provider-specific', 'provider-sber'],
                ],
                'sber_company_inn' => [
                    'value'        => '',
                    'title'        => 'ИНН компании для чеков',
                    'description'  => 'Тег ФФД 1018, 10 или 12 цифр. Обязателен при включённой фискализации, если ИНН не удаётся определить из профиля клиента.',
                    'control_type' => waHtmlControl::INPUT,
                    'class'        => ['field-provider-specific', 'provider-sber'],
                ],
                'sber_company_payment_address' => [
                    'value'        => '',
                    'title'        => 'Адрес сайта расчёта',
                    'description'  => 'Тег ФФД 1187. Если не указан, используется корневой URL сайта.',
                    'control_type' => waHtmlControl::INPUT,
                    'class'        => ['field-provider-specific', 'provider-sber'],
                ],
                'sber_ffd_version' => [
                    'value'        => '1.2',
                    'title'        => 'Версия ФФД',
                    'description'  => 'Должна совпадать с версией в настройках ОФД.',
                    'control_type' => waHtmlControl::SELECT,
                    'options'      => [
                        ['value' => '1.05', 'title' => '1.05'],
                        ['value' => '1.2', 'title' => '1.2'],
                    ],
                    'class'        => ['field-provider-specific', 'provider-sber'],
                ],
                'sber_payment_method' => [
                    'value'        => 'full_payment',
                    'title'        => 'Признак способа расчёта в чеках',
                    'description'  => 'Категория способа оплаты всех позиций в чеке — для передачи в налоговую инспекцию.',
                    'control_type' => waHtmlControl::SELECT,
                    'options'      => array_map(function($value) {
                        return ['value' => $value, 'title' => $value];
                    }, $this->getPaymentMethodTypes()),
                    'class'        => ['field-provider-specific', 'provider-sber'],
                ],
                'sber_payment_object' => [
                    'value'        => 'service',
                    'title'        => 'Признак предмета расчёта в чеках',
                    'description'  => 'Категория ваших товаров или услуг для чека. Для ФФД 1.2 значение автоматически преобразуется в числовой код.',
                    'control_type' => waHtmlControl::SELECT,
                    'options'      => array_map(function($value) {
                        return ['value' => $value, 'title' => $value];
                    }, $this->getTbankProductTypes()),
                    'class'        => ['field-provider-specific', 'provider-sber'],
                ],
                'sber_redirect_ttl' => [
                    'value'        => '1440',
                    'title'        => 'Время жизни заказа (минуты)',
                    'description'  => 'Передаётся как <code>sessionTimeoutSecs</code>. Для СБП срок не должен превышать 90 дней. По умолчанию <code>1440</code> минут (24 часа).',
                    'control_type' => waHtmlControl::INPUT,
                    'class'        => ['field-provider-specific', 'provider-sber'],
                ],
                'sber_language' => [
                    'value'        => 'ru',
                    'title'        => 'Язык платёжной формы',
                    'description'  => '',
                    'control_type' => waHtmlControl::SELECT,
                    'options'      => [
                        ['value' => 'ru', 'title' => 'Русский'],
                        ['value' => 'en', 'title' => 'Английский'],
                    ],
                    'class'        => ['field-provider-specific', 'provider-sber'],
                ],
                'sber_fee_percent' => [
                    'value'        => '0',
                    'title'        => 'Комиссия провайдера (%)',
                    'description'  => 'Ставка комиссии эквайринга или СБП в процентах для расчёта суммы комиссии.',
                    'control_type' => waHtmlControl::INPUT,
                    'class'        => ['field-provider-specific', 'provider-sber'],
                ],
                'sber_test_mode' => [
                    'value'        => '',
                    'title'        => 'Тестовый режим',
                    'description'  => 'Переключает запросы на тестовый контур <code>ecomtest.sberbank.ru</code> (прод — <code>epay.sberbank.ru</code>) и включает подробное логирование.',
                    'control_type' => waHtmlControl::CHECKBOX,
                    'class'        => ['field-provider-specific', 'provider-sber'],
                ],
                'sber_verify_ssl' => [
                    'value'        => '1',
                    'title'        => 'Проверять TLS-сертификат',
                    'description'  => 'Проверять TLS-сертификат платёжного шлюза. Отключайте только при отсутствии актуальных корневых сертификатов в системе.',
                    'control_type' => waHtmlControl::SELECT,
                    'options'      => [
                        ['value' => '1', 'title' => 'Да'],
                        ['value' => '0', 'title' => 'Нет'],
                    ],
                    'class'        => ['field-provider-specific', 'provider-sber'],
                ],

                //
                // Fields for provider='empty'
                //
                'text' => [
                    'value'        => 'Спасибо за заказ!
Пожалуйста, свяжитесь с менеджером магазина по поводу оплаты.',
                    'title'        => 'Текст об оплате',
                    'description'  => 'Будет показан покупателю вместо QR-кода на оплату.',
                    'class'        => ['field-provider-specific', 'provider-empty'],
                    'control_type' => waHtmlControl::TEXTAREA,
                ],

                // storage for callback secret hash required for validation
                'callback_secret' => [
                    'value'        => '',
                    'title'        => '',
                    'description'  => '',
                    'control_type' => waHtmlControl::HIDDEN,
                ],
            ];
        }
        return $this->config;
    }

    public function getSettingsHTML($params = array())
    {
        $installer_zone = self::getGeoZone();

        $last_save_response = $this->getSettings('last_save_response');

        $wa_callback_url = $this->getSettings('wa_callback_url');
        if ($wa_callback_url) {
            $this->config['wa_callback_url']['value'] = $wa_callback_url;
        } else {
            unset(
                $this->config['wa_callback_url'],
                $this->config['wa_callback_url_help']
            );
        }
        $fields_html = parent::getSettingsHTML($params);

        $view = wa('webasyst')->getView();
        $view->assign([
            //'last_save_response' => $last_save_response,
            'wa_pay_support' => (new waWebasystIDClientManager)->isConnected() && wa()->getUser()->getWebasystContactId() > 0,
            'installer_zone' => $installer_zone,
            'fields_html' => $fields_html,
            'is_new' => !is_numeric($this->getPluginKey()),
        ]);
        return $view->fetch(wa()->getConfig()->getRootPath() .'/wa-system/payment/templates/waPaySettings.html');
    }

    public function getGuide($params = array())
    {
        if (SystemConfig::isDebug()) {
            return <<<HTML
                <span class="small" id="js-toggle-debug-info"><i class="fas fa-caret-right"></i><i class="fas fa-caret-down hidden"></i> Webasyst Pay communication debug</span>
                <script>(function(){
                    const header = $('#js-toggle-debug-info').click(function() {
                        header.siblings('pre').toggleClass('hidden');
                        header.find('.fa-caret-down,.fa-caret-right').toggleClass('hidden');
                    });
                }());</script>
HTML
            .'<pre class="hidden">'.wa_dump_helper(ref($this->getSettings('last_save_response'))).'</pre>';
        }
    }

    /**
     * Called by app when user saves plugin settings. Plugin is expected to post-process and
     * save its settings either via $this->getAdapter()->setSettings($this->id, $this->key, $name, $value)
     * or plugin's own storage (e.g. DB table).
     *
     * @param array $settings   form fields rendered by $this->getSettingsHTML()
     */
    public function saveSettings($settings = array())
    {
        switch (ifset($settings, 'provider', 'empty')) {
            case 'tbank':
                $defaults = [
                    'terminal_key' => '',
                    'terminal_password' => '',
                    'currency_id' => '',
                    'two_steps' => 0,
                    'check_data_tax' => 0,
                    'taxation' => '',
                    'payment_object_type_product' => '',
                    'payment_object_type_service' => '',
                    'payment_object_type_shipping' => '',
                    'payment_method_type_tbank' => '',
                    'finalization_receipt_tbank' => '',
                    'payment_ffd' => '',
                    'payment_language' => '',
                    'testmode' => 0,
                ];
                $api_save_request = [
                    'provider' => 'tbank',
                    'settings' => array_intersect_key($settings + $defaults, $defaults),
                ];

                foreach (array_keys($api_save_request['settings']) as $k) {
                    if (substr($k, -6) === '_tbank') {
                        $api_save_request['settings'][substr($k, 0, -6)] = $api_save_request['settings'][$k];
                        unset($api_save_request['settings'][$k]);
                    }
                }
                break;
            case 'yookassa':
                $defaults = [
                    'shop_id' => '',
                    'shop_password' => '',
                    'receipt' => 0,
                    'payment_subject_type_product' => '',
                    'payment_subject_type_service' => '',
                    'payment_subject_type_shipping' => '',
                    'payment_method_type' => '',
                    'finalization_receipt' => '',
                    'taxes' => '',
                    'tax_system_code' => '',
                    'merchant_currency' => '',
                    'manual_capture' => 0,
                    'payment_ffd_yookassa' => '',
                ];
                $api_save_request = [
                    'provider' => 'yookassa',
                    'settings' => array_intersect_key($settings + $defaults, $defaults),
                ];
                foreach (array_keys($api_save_request['settings']) as $k) {
                    if (substr($k, -9) === '_yookassa') {
                        $api_save_request['settings'][substr($k, 0, -9)] = $api_save_request['settings'][$k];
                        unset($api_save_request['settings'][$k]);
                    }
                }
                break;
            case 'tochka':
                $defaults = [
                    'tochka_cyclops_private_key' => '',
                    'tochka_cyclops_thumbprint' => '',
                    'tochka_cyclops_system' => '',
                    'tochka_cyclops_nominal_code' => '',
                    'tochka_cyclops_nominal_bic' => '',
                    'tochka_cyclops_merchant_id' => '',
                    'tochka_cyclops_qr_width' => '300',
                    'tochka_cyclops_qr_height' => '300',
                    'tochka_redirect_ttl' => '1440',
                    'tochka_fee_percent' => '0',
                    'tochka_test_mode' => 0,
                ];
                $api_save_request = [
                    'provider' => 'tochka',
                    'settings' => array_intersect_key($settings + $defaults, $defaults),
                ];
                break;
            case 'vtb':
                $defaults = [
                    'vtb_sbp_merchant_authorization' => '',
                    'vtb_sbp_client_id' => '',
                    'vtb_client_secret' => '',
                    'vtb_redirect_ttl' => '1440',
                    'vtb_fee_percent' => '0',
                    'vtb_test_mode' => 0,
                    'vtb_verify_ssl' => 0,
                ];
                $api_save_request = [
                    'provider' => 'vtb',
                    'settings' => array_intersect_key($settings + $defaults, $defaults),
                ];
                break;
            case 'alfa':
                $defaults = [
                    'alfa_username' => '',
                    'alfa_password' => '',
                    'alfa_token' => '',
                    'alfa_two_steps' => 0,
                    'alfa_check_data_tax' => 0,
                    'alfa_tax_system' => '0',
                    'alfa_redirect_ttl' => '1440',
                    'alfa_language' => 'ru',
                    'alfa_fee_percent' => '0',
                    'alfa_test_mode' => 0,
                    'alfa_verify_ssl' => '1',
                    'alfa_callback_secret' => '',
                ];
                $api_save_request = [
                    'provider' => 'alfa',
                    'settings' => array_intersect_key($settings + $defaults, $defaults),
                ];
                break;
            case 'sber':
                $defaults = [
                    'sber_username' => '',
                    'sber_password' => '',
                    'sber_two_steps' => 0,
                    'sber_check_data_tax' => 0,
                    'sber_tax_system' => '0',
                    'sber_company_sno' => '',
                    'sber_company_email' => '',
                    'sber_company_inn' => '',
                    'sber_company_payment_address' => '',
                    'sber_ffd_version' => '1.2',
                    'sber_payment_method' => 'full_payment',
                    'sber_payment_object' => 'service',
                    'sber_redirect_ttl' => '1440',
                    'sber_language' => 'ru',
                    'sber_fee_percent' => '0',
                    'sber_test_mode' => 0,
                    'sber_verify_ssl' => '1',
                ];
                $api_save_request = [
                    'provider' => 'sber',
                    'settings' => array_intersect_key($settings + $defaults, $defaults),
                ];
                break;
            default: // empty
                $settings['provider'] = 'empty';
                $api_save_request = [
                    'provider' => 'empty',
                    'settings' => [
                        'text' => ifset($settings, 'text', ''),
                    ],
                ];
        }

        // Save selected provider to Webasyst Pay server.
        // If something goes wrong, remember the error in app storage to show later in getSettingsHTML()
        $api_save_request['callback_url'] = $this->getRelayUrl();
        $response = $this->apiQuery('PAY_SETTINGS', '', $api_save_request, waNet::METHOD_PUT);
        $settings['last_save_response'] = $response;
        //$settings['last_save_response']['__request'] = $api_save_request;
        $settings['allowed_currency'] = ifset($response, 'response', 'allowed_currency', true);
        $settings['do_fiscalization'] = ifset($response, 'response', 'do_fiscalization', null);

        $wa_callback_url = ifset($response, 'response', 'wa_callback_url', null);
        if ($wa_callback_url) {
            $settings['wa_callback_url'] = $wa_callback_url;
        } else {
            unset($settings['wa_callback_url']);
        }
        $new_callback_secret = ifset($response, 'response', 'callback_secret', null);
        if ($new_callback_secret) {
            $settings['callback_secret'] = $new_callback_secret;
        }
        if (empty($settings['callback_secret'])) {
            $response = $this->apiQuery('PAY_SETTINGS', '', [
                'callback_secret' => true,
            ], waNet::METHOD_PATCH);
            $settings['last_save_response']['additional PATCH request'] = $response;
            $settings['callback_secret'] = ifset($response, 'response', 'callback_secret', null);
        }

        // Save settings of all providers to app storage
        return parent::saveSettings($settings);
    }

    public function paymentOptions($order_data): array
    {
        $provider = $this->getSettings('provider');
        if ($provider === 'empty') {
            $text = $this->getSettings('text');
            if (!$text) {
                return [];
            }
            return [[
                'name' => $text,
                'description' => '',
                //'logo' => ifset($opt, 'logo', $m['logo']),
                'payment_form_data' => [],
            ]];
        }

        return [[
            'name' => 'Оплатить картой',
            'description' => 'МИР, Visa, MasterCard, SberPay, T-Pay, карты российских банков',
            //'logo' => ifset($opt, 'logo', $m['logo']),
            'payment_form_data' => [],
        ]];
    }

    public function payment($payment_form_data, $order_data, $auto_submit = false)
    {
        $request_data = $this->getRequestDataPaymentInit($order_data, $payment_form_data);
        try {
            $response = $this->apiQuery('PAY', 'payment-url', $request_data, waNet::METHOD_POST);
        } catch (Throwable $e) {
            self::log($this->id, [
                'Ошибка запроса к API Webasyst Pay',
                'method' => __METHOD__,
                'merchant' => $this->app_id.'/'.$this->merchant_id,
                'request' => $request_data,
                'exception' => (string) $e,
            ]);
            return _ws('Payment initialization error:').' '.$e->getMessage();
        }

        // already paid?..
        $error = ifset($response, 'response', 'error', null);
        if ($response['status'] == 409) {
            if ($error == 'already_paid') {
                $r = $this->apiQuery('PAY', 'check', ['order_id' => $order_data['id']], waNet::METHOD_GET);

                $do_fiscalization = ifset($r, 'response', 'declare_fiscalization', false);
                if ($do_fiscalization) {
                    $do_fiscalization = ifempty($r, 'response', 'declare_fiscalization_data', true);
                }
                $fee_amount = null;
                if (isset($r['response']['service_fee_value']) || isset($r['response']['provider_fee_value'])) {
                    $fee_amount = ifset($r, 'response', 'service_fee_value', 0.0) + ifset($r, 'response', 'provider_fee_value', 0.0);
                }
                $this->handlePayment(
                    $order_data['id'], $order_data['total'], $order_data['currency'],
                    $do_fiscalization,
                    ifset($r, 'response', 'payment_state', null) === waPayment::STATE_CAPTURED,
                    ifset($r, 'response', 'payment_method', null) === 'sbp',
                    ifset($r, 'response', 'service_fee_percent', null),
                    $fee_amount
                );
            //} else if ($error == 'already_in_progress') {
            //} else if ($error == 'already_refunded') {
            } else {
                self::log($this->id, [
                    'Ошибка инициализации платежа через API Webasyst Pay.',
                    'method' => __METHOD__,
                    'merchant' => $this->app_id.'/'.$this->merchant_id,
                    'request' => $request_data,
                    'response' => $response,
                ]);
                return sprintf('%s (%s)', ifset($response, 'response', 'error_description', 'API Error'), ifset($response, 'response', 'error', 'unknown'));
            }
            return _ws('The payment status has changed, please reload this page.');
        }

        $provider = $this->getSettings('provider');
        if ($provider === 'empty') {
            $text = $this->getSettings('text');
            if ($text) {
                return $text;
            }
        }

        if ($error) {
            return ifempty($response, 'response', 'error_description', $error);
        }

        $payment_url = ifset($response, 'response', 'payment_url', null);
        if ($payment_url) {
            if ($auto_submit) {
                return '<script>window.location = '.json_encode($payment_url).';</script>';
            } else {
                $button_text = _ws('Pay now');

                $hidden_fields = '';
                $query_string = parse_url($payment_url, PHP_URL_QUERY);
                if ($query_string) {
                    parse_str($query_string, $query_params);
                    $hidden_fields = join("\n", array_map(function($v, $k) {
                        return sprintf('<input type="hidden" name="%s" value="%s">', $k, $v);
                    }, $query_params, array_keys($query_params)));
                    $payment_url = explode('?', $payment_url, 2)[0];
                }

                return <<<EOF
                    <form action="{$payment_url}" method="get" target="_top">
                        {$hidden_fields}
                        <input type="submit" value="{$button_text}" />
                    </form>
EOF;
            }
        }

        return ifset($response, 'response', 'text', _ws('Payment method Webasyst Pay is not set up.'));
    }

    public function image($order_data)
    {
        $request_data = $this->getRequestDataPaymentInit($order_data);
        $response = $this->apiQuery('PAY', 'sbp', $request_data, waNet::METHOD_POST);

        $payment_url = ifset($response, 'response', 'qr_image', null);
        if ($payment_url) {
            $result = [
                'name' => 'СБП',
                'description' => 'Отсканируйте QR-код в приложении своего банка для быстрой оплаты.',
                'image_data_url' => $payment_url,
            ];
            $image_file_url = $this->saveQrImage($payment_url);
            if ($image_file_url) {
                $result['image_url'] = $image_file_url;
            }
            $payload = ifset($response, 'response', 'qr_payload', null);
            if ($payload) {
                // for SBP this is URL like https://qr.nspk.ru/Axxxxx
                $result['qr_payload'] = $payload;
            }
            return $result;
        }

        $error = ifempty($response, 'response', 'error_description', ifset($response, 'response', 'error', null));
        $error = ifempty($error, _ws('Payment method Webasyst Pay is not set up.'));
        throw new waException($error);
    }

    public function refund($transaction_raw_data)
    {
        $transaction = $transaction_raw_data['transaction'];
        $refund_amount = $transaction_raw_data['refund_amount'];
        $refund_amount = $refund_amount === true ? $transaction['amount'] : $refund_amount;
        $is_full_refund = $refund_amount >= $transaction['amount'];
        $request_data = $this->getRequestDataRefund($refund_amount, $transaction, ifset($transaction_raw_data, 'refund_items', null));
        $response = $this->apiQuery('PAY', 'refund', $request_data, waNet::METHOD_POST);
        if ($response['status'] != 204 && $response['status'] != 200) {
            self::log($this->id, [
                'Ошибка при попытке выполнить возврат через API Webasyst Pay.',
                'method' => __METHOD__,
                'request' => $request_data,
                'response' => $response,
            ]);
            $error = ifempty($response, 'response', 'error_description', ifset($response, 'response', 'error', null));
            $error = ifempty($error, 'Ошибка при попытке выполнить возврат через API Webasyst Pay.');
            return [
                'result'      => -1,
                'data'        => $response,
                'description' => $error,
            ];
        }

        $now = date('Y-m-d H:i:s');
        $refund_transaction = [
            'native_id'       => $transaction['native_id'],
            'type'            => self::OPERATION_REFUND,
            'state'           => $is_full_refund ? self::STATE_REFUNDED : self::STATE_PARTIAL_REFUNDED,
            'result'          => 1,
            'order_id'        => $transaction['order_id'],
            'customer_id'     => $transaction['customer_id'],
            'amount'          => $refund_amount,
            'currency_id'     => $transaction['currency_id'],
            'parent_id'       => $transaction['id'],
            'create_datetime' => $now,
            'update_datetime' => $now,
        ];
        $this->saveTransaction($refund_transaction);
        return [
            'result'      => 0,
            'data'        => null,
            'description' => '',
        ];
    }

    public function capture($transaction_raw_data)
    {
        $order_data = $transaction_raw_data['order_data'];
        $transaction = $transaction_raw_data['transaction'];
        $response = $this->apiQuery('PAY', 'capture', [
            'order_id' => $transaction['order_id'],
        ], waNet::METHOD_POST);

        $success = $response['status'] == 204;

        if ($success) {
            $datetime = date('Y-m-d H:i:s');
            $this->saveTransaction([
                'native_id'       => $transaction['native_id'],
                'type'            => self::OPERATION_CAPTURE,
                'state'           => self::STATE_CAPTURED,
                'result'          => '1',
                'order_id'        => $transaction['order_id'],
                'customer_id'     => $transaction['customer_id'],
                'amount'          => $transaction['amount'],
                'currency_id'     => $transaction['currency_id'],
                'parent_id'       => $transaction['id'],
                'create_datetime' => $datetime,
                'update_datetime' => $datetime,
            ]);
            return [
                'result'      => 0,
                'description' => '',
            ];
        }

        // check if payment is already captured previously
        $r = $this->apiQuery('PAY', 'check', ['order_id' => $transaction['order_id']], waNet::METHOD_GET);
        if (ifset($r, 'response', 'payment_state', null) === waPayment::STATE_CAPTURED) {
            return [
                'result'      => 0,
                'description' => '',
            ];
        }

        self::log($this->id, [
            'Unable to capture transaction',
            'capture_response' => $response,
            'check_response' => $r,
            $transaction_raw_data,
        ]);

        return [
            'result'      => -1,
            'description' => ifset($response, 'response', 'error_description', ifset($response, 'response', 'error', '')),
        ];
    }

    public function cancel($transaction_raw_data)
    {
        $transaction = $transaction_raw_data['transaction'];
        $response = $this->apiQuery('PAY', 'cancel', [
            'order_id' => $transaction['order_id'],
        ], waNet::METHOD_POST);

        $success = $response['status'] == 204;
        if ($success) {
            $datetime = date('Y-m-d H:i:s');
            $transaction = $this->saveTransaction([
                'native_id'       => $transaction['native_id'],
                'type'            => self::OPERATION_CANCEL,
                'state'           => self::STATE_CANCELED,
                'result'          => '1',
                'order_id'        => $transaction['order_id'],
                'customer_id'     => $transaction['customer_id'],
                'amount'          => $transaction['amount'],
                'currency_id'     => $transaction['currency_id'],
                'parent_id'       => $transaction['id'],
                'create_datetime' => $datetime,
                'update_datetime' => $datetime,
            ]);
            return [
                'result'      => 0,
                'description' => '',
                'data' => $transaction,
            ];
        }

        // check if payment is already canceled previously
        $r = $this->apiQuery('PAY', 'check', ['order_id' => $transaction['order_id']], waNet::METHOD_GET);
        if (ifset($r, 'response', 'payment_state', null) === waPayment::STATE_CANCELED) {
            return [
                'result'      => 0,
                'description' => '',
            ];
        }

        self::log($this->id, [
            'Unable to cancel transaction',
            'cancel_response' => $response,
            'check_response' => $r,
            $transaction_raw_data,
        ]);

        return [
            'result'      => -1,
            'description' => ifset($response, 'response', 'error', ''),
        ];
    }

    protected function getRequestDataRefund($refund_amount, $transaction, ?array $items=null)
    {
        $request_data = [
            'order_id' => $transaction['native_id'],
            'refund_amount' => $refund_amount === true ? $transaction['amount'] - ifset($transaction, 'refunded_amount', 0) : $refund_amount,
        ];
        if ($items) {
            $request_data['refund_items'] = $this->getRequestDataItems($items);
        }
        return $request_data;
    }

    protected function getRequestDataPaymentInit($order_data, $payment_form_data=[])
    {
        $request_data = [
            'id' => $order_data['id'],
            'amount' => $order_data['total'],
            'discount' => $order_data['discount'],
            'tax' => $order_data['tax'],
            'tax_included' => (bool) $order_data['tax_included'],
            'shipping' => $order_data['shipping'],
            'shipping_tax_rate' => $order_data['shipping_tax_rate'],
            'shipping_tax_included' => (bool) $order_data['shipping_tax_included'],
            'subtotal' => $order_data['subtotal'],
            'currency_id' => $order_data['currency'],
            'description' => $order_data['description'],
        ];
        if (!empty($order_data['id_str'])) {
            $request_data['number'] = $order_data['id_str'];
        }

        $sales_channel = ifset($order_data, 'params', 'sales_channel', null);
        if ($this->app_id === 'shop' && $sales_channel) {
            [$channel_type, $channel_id] = explode(':', $sales_channel, 2) + ['', null];
            $request_data['app_platform'] = $channel_type;
            if ($channel_id && wa_is_int($channel_id)) {
                $request_data['app_channel_id'] = 'shop-'.$channel_id;
            }
            $channel_signature = ifset($order_data, 'params', 'channel_signature', null);
            if ($channel_signature) {
                $request_data['channel_signature'] = $channel_signature;
            }
        }

        try {
            if (!empty($order_data['customer_contact_id'])) {
                $c = new waContact($order_data['customer_contact_id']);
                $email = $c->get('email', 'default');
                $phone = $c->get('phone', 'default');
            }
        } catch (waException $e) {
            // contact is deleted
        }
        if (!empty($email)) {
            $request_data['customer']['email'] = $email;
        }
        if (!empty($phone)) {
            $request_data['customer']['phone'] = $phone;
        }
        if (wa()->getEnv() == 'frontend') {
            $request_data['customer_ip'] = waRequest::getIp();
        }

        $request_data['items'] = $this->getRequestDataItems($order_data['items'], (bool) $request_data['tax_included']);
        return $request_data;
    }

    protected function getRequestDataItems(array $items, bool $default_tax_included=true)
    {
        $result = [];
        foreach ($items as $item) {
            $item['tax_rate'] = ifset($item, 'tax_rate', 0);
            if ($item['tax_rate']) {
                $item['tax_included'] = (bool) ifset($item, 'tax_included', $default_tax_included);
            } else {
                $item['tax_included'] = $default_tax_included;
            }
            $result[] = array_intersect_key($item, [
                'name' => '',
                'sku' => '',
                'tax_rate' => NULL,
                'tax_included' => '0',
                //'description' => '',
                'price' => 0.0,
                'quantity' => 0,
                'total' => 0.0,
                'type' => 'product',
                //'product_id' => '1',
                //'sku_id' => '1',
                //'weight' => 0.0,
                //'height' => 0.0,
                //'length' => 0.0,
                //'width' => 0.0,
                //'weight_unit' => 'kg',
                //'dimensions_unit' => 'm',
                'stock_unit' => 'шт.',
                //'stock_unit_code' => 0,
                //'total_discount' => 0,
                //'discount' => 0,
                'product_codes' => [],
            ]);
        }
        return $result;
    }

    protected function apiQuery($endpoint, $subpath, $content, $method)
    {
        $use_system_token = $endpoint !== 'PAY_SETTINGS';
        $response = (new waServicesApi())->serviceCall($endpoint, $content, $method, [], $this->app_id.'/'.$this->merchant_id.'/'.$subpath, $use_system_token);
        return $response;
    }

    protected static function getGeoZone()
    {
        try {
            wa('installer');
            return installerHelper::getGeoZone();
        } catch (Throwable $e) {
            return substr(wa()->getLocale(), 0, 2);
        }
    }

    protected function getTbankProductTypes()
    {
        return [
            'commodity',
            'excise',
            'service',
            'gambling_bet',
            'gambling_prize',
            'lottery',
            'lottery_prize',
            'intellectual_activity',
            'payment',
            'agent_commission',
            'property_right',
            'non_operating_gain',
            'insurance_premium',
            'sales_tax',
            'resort_fee',
            'composite',
            'another',
        ];
    }

    protected function getPaymentMethodTypes()
    {
        return [
            'full_prepayment',
            'prepayment',
            'advance',
            'full_payment',
            'partial_payment',
            'credit',
            'credit_payment',
        ];
    }

    public function allowedCurrency()
    {
        $result = $this->getSettings('allowed_currency');
        if (empty($result) || $result === '1') {
            $result = true;
        }
        return $result;
    }

    public function statePolling($order_data)
    {
        if ($this->getSettings('provider') === 'empty') {
            return;
        }
        $r = $this->apiQuery('PAY', 'check', ['order_id' => $order_data['id']], waNet::METHOD_GET);
        $amount = ifset($r, 'response', 'amount', null);
        $currency = ifset($r, 'response', 'currency_id', null);
        $payment_state = ifset($r, 'response', 'payment_state', null);
        if ($amount && $currency && $payment_state) {
            if ($payment_state === waPayment::STATE_CAPTURED || $payment_state === waPayment::STATE_AUTH) {
                $do_fiscalization = ifset($r, 'response', 'declare_fiscalization', false);
                if ($do_fiscalization) {
                    $do_fiscalization = ifempty($r, 'response', 'declare_fiscalization_data', true);
                }
                $fee_amount = null;
                if (isset($r['response']['service_fee_value']) || isset($r['response']['provider_fee_value'])) {
                    $fee_amount = ifset($r, 'response', 'service_fee_value', 0.0) + ifset($r, 'response', 'provider_fee_value', 0.0);
                }
                $this->handlePayment(
                    $order_data['id'], $amount, $currency,
                    $do_fiscalization,
                    $payment_state === waPayment::STATE_CAPTURED,
                    ifset($r, 'response', 'payment_method', null) === 'sbp',
                    ifset($r, 'response', 'service_fee_percent', null),
                    $fee_amount
                );
            } else if ($payment_state == waPayment::STATE_REFUNDED || $payment_state == waPayment::STATE_PARTIAL_REFUNDED) {
                // state polling for refunds not supported yet
            }
        }
    }

    /** Perform final fiscalization for the order when order is marked as completed. */
    public function fiscalize(waOrder $order, $params=[])
    {
        if ($this->getSettings('provider') === 'empty') {
            return;
        }

        $request_data = $this->getRequestDataPaymentInit($order);
        $request_data['fiscalization_params'] = $params;
        try {
            $response = $this->apiQuery('PAY', 'fiscalize', $request_data, waNet::METHOD_POST);
        } catch (Throwable $e) {
            self::log($this->id, [
                'Ошибка запроса к API Webasyst Pay (fiscalize)',
                'method' => __METHOD__,
                'merchant' => $this->app_id.'/'.$this->merchant_id,
                'request' => $request_data,
                'exception' => (string) $e,
            ]);
            return;
        }

        $error = ifset($response, 'response', 'error', null);
        if ($error) {
            self::log($this->id, [
                'Ошибка фискализации от API Webasyst Pay (fiscalize)',
                'method' => __METHOD__,
                'merchant' => $this->app_id.'/'.$this->merchant_id,
                'request' => $request_data,
                'response' => $response,
            ]);
            return;
        }

        if (!empty($response['response']['declare_fiscalization'])) {
            $this->getAdapter()->declareFiscalization(
                $order['id'],
                $this,
                ifset($response, 'response', 'declare_fiscalization_data', null)
            );
        }
    }

    /**
     * Notifies application about a successfull payment.
     * Called after an API request when it turns out that order is already paid.
     * This happens during a callback or during attempt to initialize payment.
     */
    protected function handlePayment($order_id, $api_order_paid_amount, $currency, $do_fiscalization, $is_captured, $is_sbp=null, $fee_percent=null, $fee_amount=null)
    {
        $transaction = $this->makeWaTransactionRow($order_id, $api_order_paid_amount, $currency);
        if ($is_captured) {
            $transaction['state'] = self::STATE_CAPTURED;
            if ($this->isManualCaptureEnabled()) {
                $transaction['type'] = self::OPERATION_CAPTURE;
                $app_payment_method = self::CALLBACK_CAPTURE;
            } else {
                $transaction['type'] = self::OPERATION_AUTH_CAPTURE;
                $app_payment_method = self::CALLBACK_PAYMENT;
            }
        } else {
            $transaction['state'] = self::STATE_AUTH;
            $transaction['type'] = self::OPERATION_AUTH_ONLY;
            $app_payment_method = self::CALLBACK_AUTH;
        }
        $transaction_data = $transaction;
        unset($transaction['view_data']);

        $save_params = [];
        $fee_precise = true;
        if ($fee_percent) {
            $save_params['payment_fee_percent'] = $fee_percent;
            if ($fee_amount === null) {
                $fee_amount = round($api_order_paid_amount*$fee_percent/100, 2);
                $fee_precise = false;
            }
        }
        if ($fee_amount) {
            $save_params['payment_fee'] = $fee_amount;
        }
        if ($is_sbp) {
            $save_params['payment_is_sbp'] = 1;
        }

        // Only call app in case this is not a repeated callback (which may happen a lot during order state polling)
        $method = $this->isRepeatedCallback($app_payment_method, $transaction_data);
        if ($method == $app_payment_method) {
            if ($save_params) {
                try {
                    $this->getAdapter()->setOrderParams($order_id, $save_params);
                } catch (Throwable $e) {
                    self::log($this->id, [
                        'Unable to save order params',
                        $e->getMessage(),
                        $e instanceof waException ? $e->getFullTraceAsString() : $e->getTraceAsString(),
                        'method' => __METHOD__,
                        'order_id' => $order_id,
                        'save_params' => $save_params,
                        'request_url' => wa()->getConfig()->getRequestUrl(),
                    ]);
                }
            }

            try {
                $description = _ws('Webasyst Pay fee');
                if ($fee_amount && $fee_percent) {
                    $description .= ' '.$fee_percent.'%';
                }
                $this->getAdapter()->declareFees($order_id, $this, (float)$fee_amount, $description, $fee_precise);
            } catch (Throwable $e) {
                self::log($this->id, [
                    'Unable to declare fees',
                    $e->getMessage(),
                    $e instanceof waException ? $e->getFullTraceAsString() : $e->getTraceAsString(),
                    'method' => __METHOD__,
                    'order_id' => $order_id,
                    'fee_amount' => $fee_amount,
                ]);
            }

            $transaction_data = $this->saveTransaction($transaction) + $transaction_data;
            $this->execAppCallback($app_payment_method, $transaction_data);
        } else {
            if (SystemConfig::isDebug()) {
                self::log($this->id, [
                    'Ignore repeated callback or sate polling run',
                    'method'                   => __METHOD__,
                    'app_id'                   => $this->app_id,
                    'callback_method'          => $method,
                    'original_callback_method' => $app_payment_method,
                    'transaction_data'         => $transaction_data,
                ]);
            }
        }

        if ($do_fiscalization) {
            $this->getAdapter()->declareFiscalization(
                $order_id,
                $this,
                is_array($do_fiscalization) ? $do_fiscalization : null
            );
        }

        return $transaction_data;
    }

    /**
     * Notifies application about a completed refund.
     */
    protected function handleRefund($order_id, $api_order_refund_amount, $currency, $is_full_refund)
    {
        $transactions = (new waTransactionModel())->getByFields([
            'plugin' => $this->id,
            'app_id' => $this->app_id,
            'merchant_id' => $this->merchant_id,
            'order_id' => $order_id,
            'type' => '',
        ]);
        $initial_transaction = reset($transactions);

        $transaction = $transaction_data = [
            'type' => self::OPERATION_REFUND,
            'state' => $is_full_refund ? self::STATE_REFUNDED : self::STATE_PARTIAL_REFUNDED,
        ] + $this->makeWaTransactionRow($order_id, $api_order_refund_amount, $currency);
        if ($initial_transaction) {
            $transaction['parent_id'] = $initial_transaction['id'];
            $transaction['customer_id'] = $initial_transaction['customer_id'];
        }

        $transaction_data = $this->saveTransaction($transaction) + $transaction_data;
        if ($is_full_refund) {
            // full refund will change order state to 'refund'
            $this->execAppCallback(self::CALLBACK_REFUND, $transaction_data);
        } else {
            // partial refund will only write to order log
            $this->execAppCallback(self::CALLBACK_NOTIFY, $transaction_data);
        }
        return $transaction_data;
    }

    /**
     * Called first when a callback from Webasyst Pay servers is received.
     * This method must determine which app and order the callback is related to.
     * Plugin settings are not available yet. This is why main work is done in callbackHandler().
     *
     * @param array $request
     * @return waPayment
     * @throws waException
     */
    public function callbackInit($request)
    {
        self::log($this->id, [
            'method' => __METHOD__,
            'request_url' => wa()->getConfig()->getRequestUrl(),
            'http_method' => waRequest::getMethod(),
            'GET' => waRequest::get(),
            'POST' => waRequest::post(),
            'request_body' => file_get_contents("php://input"),
        ]);

        $this->app_id = ifset($request, 'app_id', null);
        $this->merchant_id = ifset($request, 'merchant_id', null);
        return parent::callbackInit($request);
    }

    public function callbackHandler($request)
    {
        $callback_response = [
            'code' => 204,
            'template' => 'string:',
        ];
        $order_id = ifset($request, 'order_id', null);
        if (!$order_id) {
            return $callback_response;
        }

        // Customer browser came back after a payment?
        if (empty($request['signature']) && !empty($request['type']) && waRequest::method() === waRequest::METHOD_GET) {
            // $request['type'] is waAppPayment::URL_SUCCESS or ::URL_FAIL
            $is_success = $request['type'] === 'success';
            $type = $is_success ? waAppPayment::URL_SUCCESS : waAppPayment::URL_DECLINE;
            $url = $this->getAdapter()->getBackUrl($type, [
                'order_id' => $order_id,
            ]);
            return wa()->getResponse()->redirect($url);
        }
        if (!$this->isCallbackSignatureCorrect($request)) {
            return $callback_response;
        }

        if ($request['state'] == waPayment::STATE_REFUNDED || $request['state'] == waPayment::STATE_PARTIAL_REFUNDED) {
            $this->handleRefund($order_id, $request['amount'], $request['currency_id'], $request['state'] == waPayment::STATE_REFUNDED);
        } else if ($request['state'] == waPayment::STATE_AUTH || $request['state'] == waPayment::STATE_CAPTURED) {
            $fee_amount = null;
            if (isset($request['service_fee_value']) || isset($request['provider_fee_value'])) {
                $fee_amount = ifset($request, 'service_fee_value', 0.0) + ifset($request, 'provider_fee_value', 0.0);
            }
            $this->handlePayment(
                $order_id, $request['amount'], $request['currency_id'],
                false,
                $request['state'] == waPayment::STATE_CAPTURED,
                ifset($request, 'payment_method', null) === 'sbp',
                ifset($request, 'service_fee_percent', null),
                $fee_amount
            );
        }

        if (!empty($request['declare_fiscalization'])) {
            $this->getAdapter()->declareFiscalization(
                $order_id,
                $this,
                ifset($request, 'declare_fiscalization_data', null)
            );
        }

        return $callback_response;
    }

    protected function isCallbackSignatureCorrect($data)
    {
        $callback_secret = $this->getSettings('callback_secret');
        if (!$callback_secret) {
            self::log($this->id, [
                'Empty callback secret, unable to check signature. Accepting insecure callback data',
                'request' => $data,
            ]);
            return true;
        }
        if (empty($data['signature'])) {
            self::log($this->id, [
                'Ignoring callback without a signature',
                'request' => $data,
            ]);
            return false;
        }
        $signature = hash('sha256', implode('', [
                $data['order_id'],
                $data['type'],
                $data['amount'],
                $data['currency_id'],
                $data['state'],
                $callback_secret,
        ]));
        if ($signature !== $data['signature']) {
            self::log($this->id, [
                'Ignoring callback with incorrect signature',
                'request' => $data,
                'calculated_signature' => $signature,
            ]);
        }
        return true;
    }

    protected function isManualCaptureEnabled()
    {
        switch ($this->getSettings('provider')) {
            case 'yookassa':
                return !!$this->getSettings('manual_capture');
            case 'tbank':
                return !!$this->getSettings('two_steps');
            case 'alfa':
                return !!$this->getSettings('alfa_two_steps');
            case 'sber':
                return !!$this->getSettings('sber_two_steps');
        }
        return false;
    }

    protected function makeWaTransactionRow($order_id, $amount, $currency)
    {
        $transaction_data = [
            'order_id' => $order_id,
            'native_id' => $order_id,
            'amount' => $amount,
            'currency_id' => $currency,
        ] + parent::formalizeData([]);
        return $transaction_data;
    }

    protected function saveQrImage($image_data_url)
    {
        $data = substr($image_data_url, 5);
        [$meta, $data] = explode(',', $data, 2);
        [$mime_type, $encoding] = explode(';', $meta, 2) + ['', ''];
        switch ($encoding) {
            case '':
            case 'base64':
                $data = base64_decode(str_replace(' ', '+', $data));
                break;
            default:
                return null;
        }

        $basename = md5($data).ifset(ref([
            'image/jpeg' => '.jpg',
            'image/jpg' => '.jpg',
            'image/gif' => '.gif',
            'image/webp' => '.webp',
        ]), strtolower($mime_type), '.png');
        $path = sprintf('pay/qr/%s/%s/%s', substr($basename, 0, 2), substr($basename, 2, 2), $basename);

        $file_path = wa()->getDataPath($path, true, 'webasyst');
        $file_url = wa()->getDataUrl($path, true, 'webasyst', true);

        if (!file_exists($file_path)) {
            file_put_contents($file_path, $data);
        }
        return $file_url;
    }
}
