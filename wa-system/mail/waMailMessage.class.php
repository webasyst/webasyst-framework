<?php

require_once realpath(dirname(__FILE__).'/../').'/vendors/swift/swift_required.php';

class waMailMessage extends Swift_Message
{
    /**
     * @var waIdna
     */
    protected static $_idna;

    public function addAttachment($path, $name = null, $inline = false)
    {
        $attach = Swift_Attachment::fromPath($path);
        if ($name !== null) {
            $attach->setFilename($name);
        }
        if ($inline) {
            $attach->setDisposition('inline');
        }
        $this->attach($attach);
    }

    /**
     * @param string $html
     * @param string $plaintext
     * @param string|null $charset
     * @return waMailMessage
     */
    public function setAlternativeBody($html, $plaintext, $charset = null)
    {
        $this->setBody($html, 'text/html', $charset);
        if ($plaintext === null || $plaintext === '') {
            return $this;
        }

        $children = array(
            Swift_MimePart::newInstance($plaintext, 'text/plain', $charset),
            Swift_MimePart::newInstance($this->getBody(), 'text/html', $charset),
        );
        $this->setChildren($children);
        $this->setBody('');
        $this->setContentType('multipart/alternative');

        return $this;
    }

    /**
     * @param array|string $addresses
     * @param string $name
     * @return waMailMessage
     */
    public function setTo($addresses, $name = null)
    {
        try {
            $this->_formatAddresses($addresses, $name);
            if (!is_array($addresses) && isset($name)) {
                $addresses = array($addresses => $name);
            }
            $result = array();
            foreach ((array)$addresses as $email => $name) {
                if (!is_string($email)) {
                    $email = $name;
                    $name = null;
                }
                if (!preg_match("/^[a-z0-9~@+:\[\]\.-]+$/ui", $email)) {
                    $email = $this->encodeEmail($email);
                }
                if ($name === null) {
                    $result[] = $email;
                } else {
                    $result[$email] = $name;
                }
            }
            return parent::setTo($result);
        } catch (Exception $e) {
            if (!$e instanceof waException) {
                $e = new waException($e);
            }
            throw $e;
        }
    }

    /**
     * Add a Cc: address to this message.
     *
     * If $name is passed this name will be associated with the address.
     *
     * @param string $address
     * @param string $name    optional
     *
     * @return Swift_Mime_SimpleMessage
     */
    public function addCc($address, $name = null)
    {
        $current = $this->getCc();
        $current[$address] = $name;

        return $this->setCc($current);
    }


    public function encodeEmail($email)
    {
        if (!self::$_idna) {
            self::$_idna = new waIdna();
        }
        return self::$_idna->encode($email);
    }

    /**
     * @param array|string $addresses
     * @param string $name
     * @return waMailMessage
     */
    public function setFrom($addresses, $name = null)
    {
        $this->_formatAddresses($addresses, $name);

        if (!is_array($addresses) && isset($name)) {
            $addresses = array($addresses => $name);
        }

        $result = array();
        foreach ((array)$addresses as $email => $name) {
            if (!is_string($email)) {
                $email = $name;
                $name = null;
            }
            if (!preg_match("/^[a-z0-9~@+:\[\]\.-]+$/ui", $email)) {
                $email = $this->encodeEmail($email);
            }
            if ($name === null) {
                $result[] = $email;
            } else {
                $result[$email] = $name;
            }
        }

        return parent::setFrom($result);
    }

    private function _formatAddresses(&$addresses, &$name)
    {
        if (!is_array($addresses) && $name === null && strpos($addresses, '<') !== false) {
            if ($data = $this->parseAddress($addresses)) {
                $addresses = $data['email'];
                $name = $data['name'];
            }
        }
    }

    protected function parseAddress($addresses)
    {
        $parser = new waMailAddressParser($addresses);
        $data = $parser->parse();
        if ($data) {
            return $data[0];
        }
        return false;
    }

    public function setBody($body, $contentType = 'text/html', $charset = null)
    {
        if ($contentType && $contentType == 'text/html') {
            $body = $this->prepareBody($body, $charset);
        }
        return parent::setBody($body, $contentType, $charset);
    }

    /**
     * Returns the content type of the message body as set via setBody().
     *
     * Unlike getContentType(), this ignores the multipart/* type that Swift
     * assigns when attachments or alternative parts are added.
     *
     * @return string|null
     */
    public function getBodyContentType()
    {
        return $this->_userContentType ?: $this->getContentType();
    }

    protected function prepareBody($body, $charset = null)
    {
        if (empty($body)) {
            // Do not make HTML-wrap for empty body
            // Empty body used for DKIM signature calculation
            return '';
        }
        $body = (string)$body;
        if (preg_match('/\<html|\<head|\<body/im', $body) === 0) {
            if ($charset === null) {
                $charset = 'utf-8';
            }
            return '<!DOCTYPE html>
<html>
    <head>
        <meta http-equiv="Content-Type" content="text/html; charset=' . $charset . '">
    </head>
    <body>
        ' . $body . '
    </body>
</html>';
        }
        return $body;
    }

    public function send()
    {
        if (!$this->getFrom()) {
            if ($from = waMail::getDefaultFrom()) {
                $this->setFrom($from);
            }
        }
        $mailer = new waMail(waMail::getTransportByEmail(key($this->getFrom())));

        return $mailer->send($this);
    }
}
