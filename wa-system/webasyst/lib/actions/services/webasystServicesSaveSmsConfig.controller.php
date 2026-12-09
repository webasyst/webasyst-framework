<?php

class webasystServicesSaveSmsConfigController extends webasystSettingsJsonController
{
    public function execute()
    {
        $countries = waRequest::post('countries', [], waRequest::TYPE_ARRAY);
        $countries = array_values(array_filter(array_map(function ($country) {
            return is_string($country) ? strtolower(trim($country)) : '';
        }, $countries), 'strlen'));

        $api = new waServicesApi();
        if (!$api->isConnected() || !method_exists($api, 'saveSmsConfig')) {
            $this->errors = ['countries' => _ws('Not connected to Webasyst ID.')];
            return;
        }

        try {
            $result = $api->saveSmsConfig($countries);
        } catch (Throwable $e) {
            $this->errors = ['countries' => $e->getMessage()];
            return;
        }

        if (ifset($result, 'status', null) != 200) {
            $this->errors = [
                'countries' => ifset($result, 'response', 'error_description', _ws('Unable to save the list of countries.')),
            ];
            return;
        }

        $this->response = ifset($result, 'response', []);
    }
}
