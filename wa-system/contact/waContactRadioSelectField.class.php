<?php

class waContactRadioSelectField extends waContactSelectField
{
    public function getHTML($params = array(), $attrs = '')
    {
        $html = '';
        $disabled = '';
        $value = (string) ifset($params, 'value', '');

        if (wa()->getEnv() === 'frontend' && isset($params['my_profile']) && $params['my_profile'] == '1') {
            $disabled = 'disabled="disabled"';
        }
        foreach ($this->getOptions() as $k => $v) {
            $_checked = ($k == $value ? 'checked="checked"' : '');
            $_name = $this->getHTMLName($params);
            $_val = htmlspecialchars($k);
            $_label = htmlspecialchars($v);

            $html .= <<<HTML
<label>
    <input type="radio" $_checked $disabled $attrs name="$_name" value="$_val">
    $_label
</label>
HTML;
        }

        return '<p>'.$html.'</p>';
    }
}
