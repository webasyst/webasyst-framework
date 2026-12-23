<?php

class webasystServicesJournalUrlController extends waJsonController
{
    const JOURNALS = [
        'email-transactional',
        'email-campaigns',
        'sms',
        'ai',
    ];

    public function execute()
    {
        $journal = waRequest::get('journal', '', waRequest::TYPE_STRING_TRIM);
        if (!in_array($journal, self::JOURNALS, true) || !wa()->appExists('installer')) {
            throw new waException('Journal not found', 404);
        }

        $result = (new waServicesApi)->getJournalUrl($journal);
        if (waRequest::isXMLHttpRequest()) {
            $this->response = $result;
        } elseif (ifset($result, 'response', 'url', false)) {
            wa()->getResponse()->redirect($result['response']['url']);
        } else {
            throw new waException('Journal url not found');
        }
    }
}
