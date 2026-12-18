<?php

function smarty_function_wa_print_tree($params, &$smarty)
{
    $data = $params['tree'];

    $unfolded = isset($params['unfolded']) ? $params['unfolded'] : true;
    if (!$unfolded) {
        $params['depth'] = 0;
        if (!empty($params['selected'])) {
            $iterator = new RecursiveIteratorIterator(
                new RecursiveArrayIterator($data)
            );
            $depth = 0;
            $params['expanded'] = array();
            foreach ($iterator as $k => $id) {
                if ($k == 'id') {
                    $d = $iterator->getDepth();
                    while ($d <= $depth) {
                        array_pop($params['expanded']);
                        $depth -= 2;
                    }
                    $params['expanded'][] = $id;
                    $depth = $d;
                    if ($id == $params['selected']) {
                        break;
                    }
                }
            }
        }
        unset($params['unfolded']);
    }

    $html = '<ul'. (isset($params['class']) ? ' class="'.$params['class'].'"' : '').(isset($params['attrs']) ? ' '.$params['attrs'] : '').'>';

    // Modify params for recursive calls
    $show_thumbs = !empty($params['show_thumbs']);
    unset($params['show_thumbs']);
    if (isset($params['attrs'])) {
        unset($params['attrs']);
    }
    if (isset($params['class'])) {
        if (strpos($params['class'], 'menu-v') !== false) {
            $params['class'] = 'menu-v';
        } elseif (strpos($params['class'], 'menu-h') !== false) {
            $params['class'] = 'menu-v';
        } else {
            unset($params['class']);
        }
    }

    preg_match_all('/:([a-z_]+(?:\.[a-z]+)?)/', $params['elem'], $match);

    foreach ($data as $row) {
        $li_classes = array();
        if (isset($params['selected']) && $row['id'] == $params['selected']) {
            $li_classes[] = 'selected';
        }
        if (isset($params['collapsible_class']) && !empty($row['childs'])) {
            $li_classes[] = $params['collapsible_class'];
        }
        $html .= '<li'.($li_classes ? ' class="'.implode(' ', $li_classes).'"' : '').'>';

        $elem = $params['elem'];
        foreach ($match[1] as $k) {
            if (strpos($k, '.')) {
                $kp = explode('.', $k);
                $elem = str_replace(':'.$k, isset($row[$kp[0]][$kp[1]]) ? $row[$kp[0]][$kp[1]] : '', $elem);
            } else {
                $elem = str_replace(':'.$k, isset($row[$k]) ? $row[$k] : '', $elem);
            }
        }

        if ($show_thumbs && !empty($row['thumb'])) {
            $thumb = $row['thumb'];
            $src = '';
            $src_2x = '';
            if (is_array($thumb)) {
                foreach (['url96x96' => 'url96x96@2x', 'default' => 'default@2x', 'url' => 'url2x'] as $k => $k2x) {
                    if (!empty($thumb[$k])) {
                        $src = (string)$thumb[$k];
                        $src_2x = !empty($thumb[$k2x]) ? (string)$thumb[$k2x] : '';
                        break;
                    }
                }
            } elseif (is_string($thumb) && !ctype_digit(trim($thumb))) {
                $src = trim($thumb);
            }
            if ($src) {
                $img = '<img src="'.htmlspecialchars($src).'"'
                    .($src_2x ? ' srcset="'.htmlspecialchars($src_2x).' 2x"' : '')
                    .' alt="">';
                if (preg_match('/^\s*<a\b[^>]*>/i', $elem, $a_match)) {
                    $elem = substr_replace($elem, $img, strlen($a_match[0]), 0);
                } else {
                    $elem = $img.$elem;
                }
            }
        }

        $html .= $elem;
        if (!empty($row['childs'])) {
            $expanded = isset($params['expanded']) && in_array($row['id'], $params['expanded']);
            if (!isset($params['depth']) || $params['depth'] > 0 || $expanded) {
                if (isset($params['depth']) && !$expanded) {
                    $params['depth']--;
                }
                $params['tree'] = $row['childs'];
                $html .= smarty_function_wa_print_tree($params, $smarty);
                if (isset($params['depth']) && !$expanded) {
                    $params['depth']++;
                }
            }
        }
        $html .= '</li>';
    }
    $html .= '</ul>';
    return $html;
}
