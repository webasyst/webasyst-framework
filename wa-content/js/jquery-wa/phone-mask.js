(($) => {
const DEFAULT_MASKS = [
    ['850191', '+000-000-***-*****'],
    ['396698', '+00-0-000-******'],

    ['85620', '+000 (00**) ***-****'],
    ['21821', '+000-00-***-*****'],
    ['67077', '+000-00*-******'],
    ['67078', '+000-00*-******'],
    ['68890', '+000-00*****'],

    ['1869', '+0 (000) ***-*****'],
    ['1345', '+0 (0) ***-*****'],
    ['1758', '+0 (000) ***-*****'],
    ['1670', '+0 (000) ***-*****'],
    ['2651', '+000-0-***-****'],
    ['6723', '+000-0**-****'],
    ['9665', '+000-0-****-*****'],
    ['1721', '+0 (000) ***-*****'],
    ['1868', '+0 (000) ***-*****'],
    ['6882', '+000-0*****'],
    ['1784', '+0 (000) ***-*****'],
    ['1284', '+0 (000) ***-*****'],
    ['1340', '+0 (000) ***-*****'],
    ['1664', '+0 (000) ***-*****'],
    ['1649', '+0 (000) ***-*****'],

    ['849', '0 (00*) ***-**-**'],
    ['852', '+000 **** ****'],
    ['380', '+0** (**) ***-**-***'],
    ['375', '+000 (**) ***-**-***'],
    ['254', '+000-***-*******'],
    ['996', '+000 (***) ***-****'],
    ['855', '+000-**-***-****'],
    ['686', '+000-**-****'],
    ['269', '+000-**-******'],
    ['850', '+000-****-********'],
    ['965', '+000-****-*****'],
    ['856', '+000-**-***-****'],
    ['961', '+000-**-***-****'],
    ['231', '+000-**-***-****'],
    ['266', '+000-*-***-*****'],
    ['370', '+000 (***) **-****'],
    ['352', '+000 (***) ***-****'],
    ['371', '+000-**-***-****'],
    ['218', '+000-**-***-****'],
    ['212', '+000-**-****-****'],
    ['377', '+000 (***) ***-****'],
    ['373', '+000-****-*****'],
    ['382', '+000-**-***-****'],
    ['261', '+000-**-**-******'],
    ['692', '+000-***-*****'],
    ['389', '+000-**-***-****'],
    ['223', '+000-**-**-*****'],
    ['976', '+000-**-**-*****'],
    ['853', '+000-****-*****'],
    ['596', '+000 (***) **-**-***'],
    ['222', '+000-**-**-*****'],
    ['356', '+000-****-*****'],
    ['230', '+000-***-*****'],
    ['960', '+000-***-*****'],
    ['265', '+000-*-****-*****'],
    ['258', '+000-**-***-****'],
    ['264', '+000-**-***-*****'],
    ['687', '+000-**-*****'],
    ['227', '+000-**-**-*****'],
    ['234', '+000 (***) ***-*****'],
    ['505', '+000-****-*****'],
    ['977', '+000-**-***-****'],
    ['674', '+000-***-*****'],
    ['683', '+000-*****'],
    ['968', '+000-**-***-****'],
    ['507', '+000-***-*****'],
    ['689', '+000-**-**-***'],
    ['675', '+000 (***) **-****'],
    ['970', '+000-**-***-*****'],
    ['351', '+000-**-***-*****'],
    ['680', '+000-***-*****'],
    ['595', '+000 (***) ***-****'],
    ['974', '+000-****-*****'],
    ['262', '+000-*****-*****'],
    ['381', '+000-**-***-*****'],
    ['250', '+000 (***) ***-****'],
    ['966', '+000-*-***-*****'],
    ['677', '+000-***-*****'],
    ['248', '+000-*-***-****'],
    ['249', '+000-**-***-*****'],
    ['290', '+000-*****'],
    ['386', '+000-**-***-****'],
    ['421', '+000 (***) ***-****'],
    ['232', '+000-**-*******'],
    ['378', '+000-****-*******'],
    ['221', '+000-**-***-*****'],
    ['252', '+000-**-***-****'],
    ['597', '+000-***-*****'],
    ['211', '+000-**-***-*****'],
    ['239', '+000-**-******'],
    ['503', '+000-**-**-*****'],
    ['963', '+000-**-****-****'],
    ['268', '+000-**-**-*****'],
    ['235', '+000-**-**-**-***'],
    ['228', '+000-**-***-****'],
    ['992', '+000-**-***-*****'],
    ['690', '+000-*****'],
    ['670', '+000-***-*****'],
    ['993', '+000-*-***-*****'],
    ['216', '+000-**-***-****'],
    ['676', '+000-******'],
    ['886', '+000-*-****-*****'],
    ['255', '+000-**-***-*****'],
    ['256', '+000 (***) ***-****'],
    ['598', '+000-*-***-**-***'],
    ['998', '+000-**-***-*****'],
    ['678', '+000-00-000000'],
    ['681', '+000-**-*****'],
    ['685', '+000-**-*****'],
    ['967', '+000-***-***-****'],
    ['260', '+000-**-***-*****'],
    ['263', '+000-*-*******'],

    ['89', '0 (0**) ***-**-**'],
    ['88', '0 (0**) ***-**-**'],
    ['87', '0 (0**) ***-**-**'],
    ['86', '+00 ***-****-****'],
    ['81', '+00 **-****-****'],
    ['82', '+00 **-****-****'],
    ['94', '+00-**-***-*****'],
    ['95', '+00-**-***-****'],
    ['52', '+00 (***) ***-*****'],
    ['60', '+00-**-***-*****'],
    ['31', '+00-**-***-*****'],
    ['47', '+00 (***) **-****'],
    ['64', '+00 (***) ***-****'],
    ['51', '+00 (***) ***-****'],
    ['63', '+00 (***) ***-*****'],
    ['92', '+00 (***) ***-*****'],
    ['48', '+00 (***) ***-****'],
    ['40', '+00-**-***-*****'],
    ['46', '+00-**-***-*****'],
    ['65', '+00-****-*****'],
    ['66', '+00-**-***-*****'],
    ['90', '+00 (***) ***-*****'],
    ['44', '+00-**-****-*****'],
    ['58', '+00 (***) ***-*****'],
    ['84', '+00-**-****-****'],
    ['27', '+00-**-***-*****'],

    ['7', '+0 (***) ***-**-**'],
    ['1', '+0 (***) ***-*****'],
];

const COUNTRY_MASK_RULES = {
    ru: { code: '7', startsWith: '9', length: 10, inputCode: '8', outputCode: '7' },
};

const getDefaultMasks = () => DEFAULT_MASKS.map(([startsWith, mask]) => ({ startsWith, mask }));

const normalizeCustomMasks = (masks) => {
    if (!masks) return [];
    if (Array.isArray(masks)) return masks;

    return Object.keys(masks).map((startsWith) => {
        const mask = masks[startsWith];
        return { startsWith, mask };
    });
};

const formatPhone = (masks, value = '') => {
    const digits = value.replace(/\D/g, '');
    const fallbackValue = () => `${value[0] === '+' ? '+' : ''}${digits.slice(0, 15)}`;

    if (!digits) {
        return fallbackValue();
    }

    const matchedConfigs = masks.filter(mask => digits.startsWith(mask.startsWith));
    if (!matchedConfigs.length) {
        return fallbackValue();
    }

    const { mask } = matchedConfigs[0];
    let result = '';
    let digitIndex = 0;

    for (let i = 0; i < mask.length; i++) {
        const char = mask[i];

        if (digitIndex >= digits.length) break;

        if (char === '0' || char === '*') {
            result += digits[digitIndex];
            digitIndex++;
        } else {
            result += char;
        }
    }

    return result;
};

const getCursorPosByDigits = (formattedStr, digitsCount) => {
    if (digitsCount <= 0) {
        const firstDigitIdx = formattedStr.search(/\d/);
        return firstDigitIdx > -1 ? firstDigitIdx : formattedStr.length;
    }

    let count = 0;
    for (let i = 0; i < formattedStr.length; i++) {
        if (/\d/.test(formattedStr[i])) {
            count++;
            if (count === digitsCount) {
                return i + 1;
            }
        }
    }
    return formattedStr.length;
};

const stripMaskFormatting = (str) => str.replace(/[ ()+-]/g, '');

const instances = new WeakMap();

const waPhoneMask = ({
    input = null,
    masks = null,
    allow_email = false,
    country_code = ''
} = {}) => {
    if (!input) return;
    if (instances.has(input)) instances.get(input).destroy();

    const allMasks = getDefaultMasks();
    const countryKey = String(country_code || '').toLowerCase();
    const rule = Object.prototype.hasOwnProperty.call(COUNTRY_MASK_RULES, countryKey)
        ? COUNTRY_MASK_RULES[countryKey]
        : undefined;

    normalizeCustomMasks(masks).forEach(customMask => {
        const i = allMasks.findIndex(m => m.startsWith === customMask.startsWith);
        if (i > -1) {
            allMasks[i].mask = customMask.mask;
        } else {
            allMasks.push(customMask);
        }
    });

    allMasks.sort((a, b) => b.startsWith.length - a.startsWith.length);

    let emailLikeRegex;
    try {
        emailLikeRegex = new RegExp('[\\p{L}@._]', 'u');
    } catch {
        emailLikeRegex = /[a-zA-Zа-яА-ЯёЁ@._]/;
    }

    let wasPlusPressedFirst = false;
    let isEmailLike = false;
    let previousValueWasEmailLike = false;
    let previousValue = input.value || '';

    let wasRuleApplied = false;
    let wasPrefixTransformed = false;
    let wasCodeDeleted = false;
    let lastCodeDelta = 0;

    const resetFlags = (plusPressed = false) => {
        wasPlusPressedFirst = plusPressed;
        wasRuleApplied = false;
        wasPrefixTransformed = false;
    };

    const applyCountryRule = (value, digits) => {
        if (wasRuleApplied && digits.startsWith(rule.code)) {
            const userDigits = digits.slice(rule.code.length);
            if (userDigits.length > rule.length) {
                wasRuleApplied = false;
                lastCodeDelta += -rule.code.length;
                return userDigits;
            }
            return value;
        }

        if (
            !wasRuleApplied &&
            !wasPlusPressedFirst &&
            value.trim()[0] !== '+' &&
            digits.length <= rule.length &&
            digits.slice(0, rule.startsWith.length) === rule.startsWith
        ) {
            wasRuleApplied = true;
            lastCodeDelta += rule.code.length;
            return `${rule.code}${digits}`;
        }
        return value;
    };

    const transformPhonePrefix = (value, digits) => {
        if (
            !wasPrefixTransformed &&
            !wasPlusPressedFirst &&
            value.trim()[0] !== '+' &&
            rule.inputCode &&
            rule.outputCode &&
            digits.startsWith(rule.inputCode)
        ) {
            wasPrefixTransformed = true;
            lastCodeDelta += rule.outputCode.length - rule.inputCode.length;
            return `${rule.outputCode}${digits.slice(rule.inputCode.length)}`;
        }
        return value;
    };

    const format = (value) => {
        if (rule) {
            lastCodeDelta = 0;
            if (!wasCodeDeleted) {
                let digits = value.replace(/\D/g, '');
                const transformed = transformPhonePrefix(value, digits);
                if (transformed !== value) {
                    value = transformed;
                    digits = transformed;
                }
                value = applyCountryRule(value, digits);
            }
            wasCodeDeleted = false;
        }
        const formatted = formatPhone(allMasks, value);
        if (rule && (wasRuleApplied || wasPrefixTransformed)) {
            const formattedDigits = formatted.replace(/\D/g, '');
            if (wasRuleApplied && !formattedDigits.startsWith(rule.code)) {
                wasRuleApplied = false;
            }
            if (wasPrefixTransformed && rule.outputCode && !formattedDigits.startsWith(rule.outputCode)) {
                wasPrefixTransformed = false;
            }
        }
        return formatted;
    };

    // apply initial formating
    if (!allow_email && previousValue) {
        input.value = format(previousValue);
    }

    const onInput = (e) => {
        const input = e.target;
        const currentValue = input.value;

        isEmailLike = allow_email && !!currentValue && emailLikeRegex.test(currentValue);

        if (isEmailLike && !previousValueWasEmailLike && previousValue) {
            const inserted = e.data || '';
            const selectionStart = input.selectionStart;
            const insertStart = Math.max(0, selectionStart - inserted.length);
            const leadingPlus = wasPlusPressedFirst ? '+' : '';
            let cleanBefore = stripMaskFormatting(currentValue.slice(0, insertStart));
            let cleanAfter = stripMaskFormatting(currentValue.slice(selectionStart));
            if (wasRuleApplied || wasPrefixTransformed) {
                const prefixCode = wasRuleApplied ? rule.code : rule.outputCode;
                const replacement = wasRuleApplied ? '' : rule.inputCode;
                const codeRegex = new RegExp(`^${prefixCode}`);
                if (codeRegex.test(cleanBefore)) {
                    cleanBefore = cleanBefore.replace(codeRegex, replacement);
                } else if (insertStart <= prefixCode.length + 1) {
                    cleanAfter = cleanAfter.replace(codeRegex, replacement);
                }
            }

            const valueBeforeCursor = `${insertStart > 0 ? leadingPlus : ''}${cleanBefore}${inserted}`;
            const valueAfterCursor = `${insertStart <= 0 ? leadingPlus : ''}${cleanAfter}`;

            input.value = valueBeforeCursor + valueAfterCursor;
            input.setSelectionRange(valueBeforeCursor.length, valueBeforeCursor.length);
        }

        previousValueWasEmailLike = isEmailLike;
        previousValue = input.value;

        if (isEmailLike || !currentValue) {
            resetFlags();
            return;
        }
        if (currentValue === '+') {
            resetFlags(true);
            return;
        }
        if (!currentValue.startsWith('+')) {
            resetFlags();
        }

        const selectionStart = input.selectionStart;
        const isAtEnd = selectionStart === currentValue.length;

        input.value = format(currentValue);
        previousValue = input.value;

        if (!isAtEnd) {
            const digitsBeforeCursor = Math.max(0, currentValue.slice(0, selectionStart).replace(/\D/g, '').length + lastCodeDelta);
            const newCursorPos = getCursorPosByDigits(input.value, digitsBeforeCursor);
            input.setSelectionRange(newCursorPos, newCursorPos);
        }
    };

    const onKeyDown = (e) => {
        const input = e.target;
        if (!isEmailLike && e.key === 'Backspace' && input.selectionStart === input.selectionEnd) {
            if (input.selectionStart === 0) return;
            const val = input.value;
            const idx = input.selectionStart - 1;
            const digitsBefore = val.slice(0, idx).replace(/\D/g, '');
            const digitsAfter = val.slice(idx + 1).replace(/\D/g, '');
            // if remove not digit then format again
            if (/\D/.test(val[idx])) {
                e.preventDefault();
                if ((wasRuleApplied || wasPrefixTransformed) && (wasRuleApplied ? rule.code : rule.outputCode) === digitsBefore) {
                    wasCodeDeleted = true;
                }
                if (!digitsBefore && !digitsAfter) {
                    input.value = '';
                    previousValue = '';
                    resetFlags();
                    return;
                }

                const newDigitsCount = digitsBefore.length - 1;
                const remainingDigits = digitsBefore.slice(0, newDigitsCount) + digitsAfter;
                input.value = format(remainingDigits);
                previousValue = input.value;

                if (!input.value) {
                    resetFlags();
                }

                const newPos = getCursorPosByDigits(input.value, newDigitsCount);
                input.setSelectionRange(newPos, newPos);
            } else if (
                (wasRuleApplied && val && !digitsAfter && digitsBefore === rule.code) ||
                (!wasPlusPressedFirst && val.startsWith('+') && !digitsBefore && !digitsAfter)
            ) {
                e.preventDefault();
                input.value = '';
                previousValue = '';
                resetFlags();
            }
        }
    };

    input.addEventListener('input', onInput);
    input.addEventListener('keydown', onKeyDown);

    instances.set(input, {
        destroy: () => {
            input.removeEventListener('input', onInput);
            input.removeEventListener('keydown', onKeyDown);
        }
    });
};

$.fn.waPhoneMask = function(options) {
    if (!this.length) return;

    if (options === 'destroy') {
        return this.each(function () {
            const c = instances.get(this);
            if (c) c.destroy();
        });
    }

    return this.each(function () {
        waPhoneMask({ ...(options || {}), input: this });
    });
};

})(jQuery);
