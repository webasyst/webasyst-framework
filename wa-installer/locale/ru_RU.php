<?php
return array(
    'ru_RU'
    => 'Русский',
    'Webasyst Installer'
    => 'Установщик Webasyst',
    'Continue'
    => 'Продолжить',
    'System requirements'
    => 'Системные требования',
    'Files'
    => 'Файлы',
    'Settings'
    => 'Настройки',
    'Connect'
    => 'Подключиться',
    'Retry'
    => 'Повторить',
    'Webasyst Installer will deploy the archive with Webasyst system files and apps in this folder.'
    => 'Установщик развернет в этой папке архив с ядром Webasyst и системными приложениями.',
    'Install Webasyst'
    => 'Установить Webasyst',
    'Web Server'
    => 'Сервер',
    'Host'
    => 'Сервер',
    'The server fully satisfies Webasyst system requirements.'
    => 'Сервер удовлетворяет системным требованиям для установки Webasyst.',
    'The server does not meet Webasyst system requirements. The installer cannot proceed with the installation until all requirements are satisfied.'
    => 'Сервер не удовлетворяет требованиям установки Webasyst. Продолжение установки будет возможно только после того, как все системные требования будут удовлетворены.',
    'An error occurred while attempting to validate system requirements'
    => 'Произошла ошибка при проверке системных требований',
    'All files successfully extracted. Click “Continue”.'
    => 'Файлы успешно распакованы. Нажмите «Продолжить».',

    'An error occurred during the installation'
    => 'Произошла ошибка при установке',
    'Failed to connect to the “%s” database. (%s)'
    => 'Ошибка подключения к базе данных «%s». (%s)',
    'Failed to connect to the “%s” MySQL database server. (%s)'
    => 'Ошибка подключения к серверу «%s» базы данных MySQL. (%s)',

    'MySQL database'
    => 'База данных MySQL',
    'Enter connection credentials for the MySQL database which will be used by Webasyst to store its data.'
    => 'Введите настройки подключения к базе данных MySQL, в которой Webasyst создаст таблицы для хранения данных.',
    'User'
    => 'Пользователь',
    'Password'
    => 'Пароль',
    'Database Name'
    => 'Имя базы данных',
    'Webasyst cannot be installed into the “%s” database because it already contains Webasyst tables. Please specify connection credentials for another database.'
    => 'Установка в базу данных «%s» невозможна, так как в ней уже есть таблицы Webasyst. Укажите настройки подключения к другой базе данных.',
    'The database already contains %d tables.'
    => 'База данных уже содержит %d таблиц.',

    'If you do not know what should be entered here, please contact your hosting provider technical support.'
    => 'Если вы не знаете, что вводить, обратитесь в службу поддержки вашего хостинг-провайдера.',
    'Installed!'
    => 'Установлено!',
    'Webasyst is installed and ready.'
    => 'Webasyst установлен и готов для использования.',
    'Remember this address. It is used for logging in to your Webasyst backend.'
    => 'Запомните этот адрес — он используется для входа в ваш Webasyst.',
    'Installation Guide'
    => 'Инструкции по установке',
    'install_guide_url'
    => 'https://developers.webasyst.ru/docs/installation/',
    'Extracting Webasyst archive...'
    => 'Распаковка архива Webasyst...',


    'error'
    => 'Произошла ошибка',
    'heartbeat'
    => ' ',
    'complete'
    => ' ',
    'prepare'
    => 'Подготовка',
    'copy'
    => 'Резервное копирование',
    'download'
    => 'Загрузка файлов',
    'extract'
    => 'Распаковка архива',
    'replace'
    => 'Обновление файлов',
    'cleanup'
    => 'Удаление временных файлов',
    'update'
    => 'Завершение',

    'Please install updates to verify system requirements correctly'
    => 'Загрузите последнюю версию Webasyst с сайта webasyst.ru для корректной проверки системных требований',
    'Unknown system requirement: %s'
    => 'Неизвестное системное требование "%s"',

    'PHP version'
    => 'PHP',
    'PHP has version %s but should be %s %s'
    => 'Требуется версия PHP %2$s%3$s (текущая версия на сервере — %1$s)',

    'PHP extension %s'
    => 'Расширение PHP: %s',
    'extension %s has %s version but should be %s %s'
    => 'Требуется версия расширения %1$s %3$s%4$s, текущая версия %2$s',
    'extension %s has %s version but recommended is %s %s'
    => 'Рекомендуется версия расширения %1$s %3$s%4$s, текущая версия %2$s',
    'PHP extension %s is required'
    => 'Требуется расширение %s для PHP',
    'curl'
    => 'cURL',

    'PHP setting %s'
    => 'Настройка PHP: %s',
    'setting has value %s but should be %s'
    => 'Требуемое значение %2$s, текущее значение %1$s',
    'setting has value %s but recommended %s'
    => 'Рекомендуемое значение %2$s, текущее значение %1$s',

    'Version of %s'
    => '%s, версия',
    '%s has %s version but should be %s %s'
    => 'Требуется версия %1$s %3$s%4$s, текущая версия %2$s',
    '%s has %s version but recommended is %s %s'
    => 'Рекомендуется версия %1$s %3$s%4$s, текущая версия %2$s',
    '%s not installed'
    => 'Приложение %s не установлено',
    'installer'
    => 'Webasyst Installer',

    'Files access rights'
    => 'Права доступа к файлам и директориям на сервере',
    '%s should be writable'
    => 'Следующие файлы и папки должны быть доступны для записи: %s',
    '%s is writable'
    => 'Необходимые файлы и папки %s доступны для записи',

    'Files checksum'
    => 'Целостность файлов',

    'Server module %s'
    => 'Модуль сервера: %s',
    'server module loaded'
    => 'есть',
    'server module not loaded'
    => 'нет',
    'not Apache server'
    => 'Не удалось получить список установленных серверных модулей',
    'CGI PHP mode'
    => 'PHP запущен в режиме CGI',
    'Server software version'
    => 'Веб-сервер',


        'Friendly URLs supported'
    => 'Поддерживаются удобные для чтения адреса страниц, например, /page/1/',
    'Checking archives and files checksum'
    => 'Проверка целостности архива с файлами установщика и приложениями Webasyst',
    'Check folder rights for installation &amp; updates'
    => 'Необходимый уровень прав доступа для установки Webasyst и обновлений',
    'Get updates information from update servers'
    => 'Требуется для получения информации об обновлениях с сервера Webasyst',
    'Finalizing installation...'
    => 'Завершаем установку...',
    'String type functions'
    => 'Функция определения типов символов',
    'JavaScript data format support'
    => 'Поддержка формата данных JavaScript',
    'Correct Smarty functioning'
    => 'Корректная работа Smarty',

    // Console installer (wa-installer/cli.php)
    'Installation aborted.'
    => 'Установка прервана.',
    'Select locale'
    => 'Выберите язык',
    'Site domain (used in routing config and backend URL)'
    => 'Домен сайта (используется в файле маршрутизации и в URL бекенда)',
    'MySQL server host'
    => 'Сервер MySQL',
    'MySQL server port'
    => 'Порт сервера MySQL',
    'MySQL user'
    => 'Пользователь MySQL',
    'MySQL password'
    => 'Пароль MySQL',
    'Database name'
    => 'Имя базы данных',
    'Database name is required.'
    => 'Не указано имя базы данных.',
    'Connecting to'
    => 'Подключение к',
    'Applications'
    => 'Приложения',
    'system app'
    => 'системное приложение',
    'System configuration'
    => 'Конфигурация системы',
    'Database schema'
    => 'Структура базы данных',
    'First user'
    => 'Первый пользователь',
    'Create the first backend user now? (Otherwise you will be able to do it by opening the backend in a browser)'
    => 'Создать первого пользователя бекенда сейчас? (Иначе это можно будет сделать, открыв бекенд в браузере)',
    'Login'
    => 'Логин',
    'Email'
    => 'Email',
    'Contacts already exist. Skipping first user creation.'
    => 'Контакты уже существуют. Создание первого пользователя пропущено.',
    'Specified password is too long.'
    => 'Указанный пароль слишком длинный.',
    'Backend URL'
    => 'Адрес бекенда',
    'Open %s in a browser to create the first user and finish the setup.'
    => 'Откройте %s в браузере, чтобы создать первого пользователя и завершить настройку.',
);
