var WAThemeSettings = ( function($) {

    WAThemeSettings = function(options) {
        var that = this;

        // DOM
        that.$wrapper = options["$wrapper"];
        that.$form = that.$wrapper.find('#theme-settings');
        that.$button = that.$form.find(':submit');
        that.$error = that.$wrapper.find('#theme-settings-error');
        that.$message = that.$wrapper.find('#theme-settings-message');
        that.$theme_navigation = that.$wrapper.find('.js-theme-navigation');
        that.$expand_collapse_all = that.$theme_navigation.find('.js-expand-collapse-all');
        that.$search_input = that.$wrapper.find('.js-search-setting');
        that.$anchors = that.$theme_navigation.find('.js-anchors');
        that.$divider_list = that.$wrapper.find('.js-divider-list');
        that.$settings_list = that.$wrapper.find('.js-settings-list');
        that.$global_dividers = that.$settings_list.find('.js-theme-setting-divider[data-divider-level="1"]');
        that.$other_blocks = that.$wrapper.find('.js-theme-other-data');
        that.$bottombar = $('.bottombar');

        that.$button = that.$wrapper.find('.js-bb-submit');
        if(!that.$button.length) {
            that.$button = that.$wrapper.parent().find('.js-bb-submit');
        }

        // VARS
        that.theme_id = options["theme_id"];
        that.theme_routes = options["theme_routes"];
        that.has_child_themes = options["has_child_themes"];
        that.design_url = options["design_url"];
        that.locale = options["locale"];
        that.wa_url = options["wa_url"];
        that.templates = options["templates"];
        that.current_domain = options["current_domain"];
        that.data = options["data"];
        that.locales = options["locales"];
        that.has_theme_usage = options["has_theme_usage"];
        that.theme_storage_key = "theme/"+that.theme_id+"/expand";
        that.expand_all_storage_value = '-ALL-';
        that.classes = {
            expand_all: 'js-expand-all',
            collapse_all: 'js-collapse-all',
            divider_expand: 'js-divider-expand',
            divider_collapse: 'js-divider-collapse'
        };

        // DYNAMIC VARS

        // INIT
        that.initClass();
    };

    WAThemeSettings.prototype.initClass = function() {
        var that = this;

        //
        var url = $('#wa-theme-routing-url');
        if(url.length) {
            $('#wa-theme-'+that.theme_id+' .js-theme-routing-url').removeClass('js-theme-routing-url').wrap('<a href="'+url.attr('href')+'"></a>');
        }

        //
        $('.create-new-route-control').focus(function(){
            $('#create-new-route-choice').attr('checked', 'checked');
        });

        // By default, all groups are hidden.
        // The one that the user did not close in the session -
        // we will disclose right now
        var expand_group = (localStorage.getItem(that.theme_storage_key) || null),
            $divider_expand_icons = that.$form.find('i.js-divider-expand');

        $divider_expand_icons.each(function (i, icon) {
            var $divider = $(icon).parents('.js-theme-setting-divider'),
                divider_id = $divider.data('divider-id');

            if (expand_group == that.expand_all_storage_value || divider_id == expand_group) {
                $divider.find('.js-settings-group').show();
                const $caret = $divider[0]
                    .querySelector('.fa-caret-right.js-divider-expand');

                if ($caret !== null) {
                    $caret.setAttribute('title', that.locale.collapse);
                    $caret.classList.remove('js-divider-expand');
                    $caret.classList.add('js-divider-collapse', 'fa-rotate-90');
                }

                $divider.find('h1.js-divider-expand')
                        .removeClass('js-divider-expand')
                        .addClass('js-divider-collapse');

                that.$anchors.find('.js-anchor-item[data-divider-id="'+ divider_id +'"]').addClass('selected');
            }
        });

        if (expand_group == that.expand_all_storage_value) {
            that.$other_blocks.each(function () {
                that.expandOtherBlock($(this), true);
            });
        }

        //
        that.initDialog();
        that.initThemeRenameDialog();
        that.initThemeImportSettingsDialog();
        that.initThemeDownloadDialog();
        that.initThemeUpdateDialog();
        that.initThemeParentDialog();
        that.initThemeCopyDialog();
        that.initThemeResetDialog();
        that.initThemeStartUsingDialog();
        that.initThemeDelete();

        that.initThemeExportSettingsDialog();
        //
        that.initAnchorLink();
        //
        that.initSettingsSearch();
        //
        that.initInvisibleSettings();
        //
        that.initExpandCollapseGroups();
        //
        that.initSettingsControl();
        //
        that.initBlocksControl();
        //
        that.initScrollToTopButton();
        //
        that.initOtherDataBlocks();
        //
        that.initSubmit();
    };

    WAThemeSettings.prototype.initThemeRenameDialog = function() {
        let that = this,
            $link = that.$wrapper.find('.js-theme-rename'),
            $wrapper = that.$wrapper.find('#wa-theme-name-dialog').clone();

        $link.on('click', function (e) {
            e.preventDefault();
            $.waDialog({
                $wrapper,
                onOpen($dialog) {
                    const $form = $dialog.find('form'),
                        $button = $dialog.find('[type="submit"]'),
                        $footer = $dialog.find('.dialog-footer');

                    $form.on('submit', function (e) {
                        e.preventDefault();
                        $footer.find('.state-error-hint').remove();
                        $button.attr('disabled', true).prop('disabled', true);
                        let id = $.trim($dialog.find('#wa-theme-rename-id').val()),
                            name = $.trim($dialog.find('#wa-theme-rename-name').val()),
                            href= '?module=design&action=themeRename',
                            data = {
                                theme: that.theme_id,
                                id: id,
                                name: name
                            };

                        $.post(href, data, function (response) {
                            if (response.status == 'ok') {
                                if(response.data.redirect) {
                                    if (location.hash.includes('#/themes/theme=')) {
                                        const theme = response.data.redirect.match(/theme=([^&\/]+)/)[1];
                                        if (theme) {
                                            location.hash = location.hash.replace(/theme=([^&\/]+)[\/&]?/, (...match) => match[0].replace(match[1], theme));
                                        }
                                    } else {
                                        location.href = location.href.replace(/(\?|#).*$/,'') + response.data.redirect;
                                    }
                                }
                                location.reload();
                            } else if (response.errors) {
                                $footer.append($('<span class="state-error-hint"></span>').html(response.errors));
                            }
                            $button.attr('disabled', false).prop('disabled', false);
                        }, "json");
                    })
                }
            });
        });
    };

    WAThemeSettings.prototype.initThemeExportSettingsDialog = function () {
        var that = this,
            $export_button = that.$wrapper.find('.js-export-theme-settings'),
            $export_error = that.$wrapper.find('.js-export-error'),
            $export_error_caption = that.$wrapper.find('.js-export-error-caption'),
            href = $export_button.attr('href');

        $export_button.on('click', function (e) {
            $.ajax({
                url: href,
                type: 'POST',
                async: false,
                cache: false,
            }).done(function(res) {
                if (res.status === 'fail') {
                    var app_link = '';
                    if (res.errors.app_name != null) {
                        app_link = '<a href="' + res.errors.app_url + '">' +
                                    res.errors.app_name + ' - ' + res.errors.appearance_name + '</a>';
                    }
                    $export_error_caption.html(res.errors.message + app_link);
                    $export_error.slideDown();
                    $export_error.removeClass('hidden').css('display', 'inline-block');
                    $export_button.closest('li').addClass('disabled');
                    e.preventDefault();
                } else {
                    $export_error_caption.empty();
                    $export_error.slideUp();
                }
            });
        });
    };

    WAThemeSettings.prototype.initThemeImportSettingsDialog = function () {
        const that = this,
            $link = that.$wrapper.find('.js-import-theme-settings'),
            $wrapper = that.$wrapper.find('#wa-theme-import-settings-dialog').clone();

        $link.on('click', function (e) {
            e.preventDefault();
            $.waDialog({
                $wrapper,
                onOpen($dialog, dialog) {
                    new waThemeSettingsImport({
                        $wrapper: $dialog,
                        theme_id: that.theme_id,
                        dialog: dialog
                    });
                }
            });
        });
    };

    WAThemeSettings.prototype.initThemeDownloadDialog = function () {
        const that = this,
            $link = that.$wrapper.find('.js-theme-download'),
            $wrapper = that.$wrapper.find('#wa-theme-download-dialog').clone();

        $link.on('click', function (e) {
            e.preventDefault();
            $.waDialog({
                $wrapper
            });
        });
    };

    WAThemeSettings.prototype.initThemeUpdateDialog = function() {
        const that = this,
            $link = that.$wrapper.find('.js-theme-update'),
            $dialog_wrapper = that.$wrapper.find('#wa-theme-update-dialog'),
            href = '?module=design&action=themeUpdate&theme='+that.theme_id;

        $.ajax({
            method: 'GET',
            url: href,
            global: false, // 403 for trial themes which is safe to ignore here
        }).then(function(html) {
            $dialog_wrapper.html(html);
        });

        $link.on('click', function (e) {
            e.preventDefault();
            if (!$(this).hasClass('disabled')) {
                $.waDialog({
                    $wrapper: $dialog_wrapper.clone(),
                    onOpen($dialog, dialog){
                        $dialog.on('change', 'label.bold input:checkbox', function () {
                            let l = $(this).parent();
                            if ($(this).is(':checked')) {
                                if (!l.find('span.hint').length) {
                                    l.append(' <span class="hint custom-ml-8">'+ that.locale.will_be_lost +'</span>');
                                }
                            } else {
                                l.find('span.hint').remove();
                            }
                        });

                        const $submit = $dialog.find('[type="submit"]'),
                            $footer = $dialog.find('.dialog-footer');

                        $submit.on('click', function (e) {
                            e.preventDefault();
                            $footer.find('.state-error-hint').remove();

                            $.waDialog.confirm({
                                title: that.locale.are_you_sure,
                                text: that.locale.update_notice,
                                success_button_class: 'orange',
                                success_button_title : that.locale.continue,
                                cancel_button_class: 'light-gray',
                                cancel_button_title: that.locale.cancel,
                                onSuccess: function () {
                                    $submit.attr('disabled', true).prop('disabled', true)
                                    const $loading = $('<span><i class="fas fa-spinner fa-spin"></i></span>').appendTo($footer);
                                    const data = $dialog.find('form').serialize();

                                    const enableSubmit = () => {
                                        $submit.removeAttr('disabled').prop('disabled', false);
                                        $loading.remove();
                                    };

                                    $.post(href, data, function (response) {
                                        if (response.status == 'ok') {
                                            location.reload();
                                            setTimeout(enableSubmit, 500);
                                        } else if(response.errors) {
                                            $footer.append($('<span class="state-error-hint"></span>').html(response.errors));
                                            enableSubmit();
                                        }
                                    }, "json");
                                }
                            });
                        })
                    }
                });
            }
        });
    };

    WAThemeSettings.prototype.initThemeParentDialog = function() {
        const that = this,
            $link = that.$wrapper.find('.js-theme-parent'),
            $dialog_wrapper = that.$wrapper.find('#wa-theme-parent-dialog'),
            href = "?module=design&action=themeParent";

        $dialog_wrapper.load(href);

        let $wrapper = $dialog_wrapper.clone();

        $link.on('click', function (e) {
            e.preventDefault();
            $.waDialog({
                $wrapper,
                onOpen($dialog){
                    const $submit = $dialog.find('[type="submit"]'),
                        $footer = $dialog.find('.dialog-footer');

                    $submit.on('click', function (e) {
                        e.preventDefault();

                        $submit.prop('disabled', true);
                        $footer.find('.state-error-hint').remove();

                        let data = $dialog.serialize();
                        if (!data) {
                            data = $dialog.find('form').serialize();
                        }
                        $.post(href, data, function (response) {
                            if (response.status == 'ok') {
                                location.reload();
                            } else if (response.errors) {
                                $footer.append($('<span class="state-error-hint"></span>').html(response.errors));
                            }
                            $submit.prop('disabled', false);
                        }, "json");
                    })
                }
            });
        });
    };

    WAThemeSettings.prototype.initThemeCopyDialog = function() {
        const that = this,
            $link = that.$wrapper.find('.js-theme-copy'),
            $wrapper = that.$wrapper.find('#wa-theme-copy-dialog');

        $link.on('click', function (e) {
            e.preventDefault();

            const themeCopy = (related, options, onComplete, onError) => {
                const href = "?module=design&action=themeCopy",
                    data = {
                        theme: that.theme_id,
                        related: related,
                        options:options
                    };

                $.post(href, data, function (response) {
                    if (response.status == 'ok') {
                        if (response.data.redirect) {
                            location.href = location.href.replace(/#.*$/, '') + response.data.redirect;
                            location.reload();
                        } else {
                            $wrapper.remove()
                            location.reload(true);
                        }
                    } else if (response.errors) {
                        if (typeof onError === 'function') {
                            onError(response.errors);
                        } else {
                            $.waDialog.alert({
                                title: that.locale.error,
                                text: `<div class="state-error">${response.errors}</div>`,
                                button_title: that.locale.close,
                                button_class: 'light-gray',
                            });
                        }
                    }

                    if (typeof onComplete === 'function') {
                        onComplete();
                    }
                }, "json");
            };

            if ($(this).data('related')) {
                $.waDialog({
                    $wrapper,
                    onOpen($dialog){
                        const $form = $dialog.find('form'),
                            $footer = $dialog.find('.dialog-footer'),
                            $submit = $dialog.find('[type="submit"]');

                        $form.on('submit', function (e) {
                            e.preventDefault();
                            $submit.prop('disabled', true);
                            $footer.find('.state-error-hint').remove();

                            const related = $form.find(':input:checked').val();
                            const options = {
                                id: $form.find("#wa-theme-copy-id").val(),
                                name: $form.find("#wa-theme-copy-name").val()
                            };
                            themeCopy(related, options, () => {
                                $submit.prop('disabled', false);
                            }, (err) => {
                                $footer.append($('<span class="state-error-hint"></span>').html(err));
                            });
                        });
                    }
                });
            } else {
                themeCopy(false,null);
            }
        });
    };

    WAThemeSettings.prototype.initThemeResetDialog = function() {
        const that = this,
            $link = that.$wrapper.find('.js-theme-reset'),
            $dialog_wrapper = that.$wrapper.find('#wa-theme-reset-dialog'),
            href = "?module=design&action=themeReset";

        $dialog_wrapper.load(href);
        let $wrapper = $dialog_wrapper.clone();
        $link.on('click', function (e) {
            e.preventDefault();

            if ($link.data('disabled-alert')) {
                $.waDialog.alert({
                    title: '',
                    text: $link.data('disabled-alert'),
                    button_title: that.locale.close
                });
                return false;
            }

            if (!$link.hasClass('disabled'))  {
                $.waDialog({
                    $wrapper,
                    onOpen($dialog, dialog) {
                        const $form = $dialog.find('form'),
                            $footer = $dialog.find('.dialog-footer'),
                            $submit = $dialog.find('[type="submit"]');

                        $form.on('submit', function (e) {
                            e.preventDefault();
                            $submit.prop('disabled', true);
                            $footer.find('.state-error-hint').remove();
                            $.post(href, $(this).serialize(), function (response) {
                                if (response.status == 'ok') {
                                    if(response.data.redirect) {
                                        location.href = location.href.replace(/(\?|#).*$/,'') + response.data.redirect;
                                        location.reload();
                                    } else {
                                        location.reload();
                                    }
                                } else if (response.errors) {
                                    $footer.append($('<span class="state-error-hint"></span>').html(response.errors));
                                }
                                $submit.prop('disabled', false);
                            }, "json");
                        })
                    }
                });
            }
            return false;
        });
    };

    WAThemeSettings.prototype.initThemeStartUsingDialog = function() {
        let that = this,
            $link = that.$wrapper.find('.js-theme-start-using'),
            $wrapper = that.$wrapper.find('#wa-theme-start-using-dialog'),
            href = "?module=design&action=themeUse";
        const $tbody = $('#wa-theme-start-using-dialog-routes').find('tbody');

        $link.on('click', function (e) {
            e.preventDefault();
            if ($(this).hasClass('disabled')) {
                return;
            }

            $.waDialog({
                $wrapper,
                onOpen($d, dialog) {
                    const $select_domain = $d.find('select[name="domain"]');
                    const $button = $d.find('[type="submit"]');
                    const $use_all_settlements = $d.find('[name="use_all_settlements"]:checkbox');

                    const disableSubmitIf = (disabled) => {
                        $button.prop('disabled', !!disabled);
                    };
                    const checkedLength = () => {
                        return $d.find('label:not(.disabled) .js-theme-checkbox:enabled:checked').length;
                    };

                    // SELECT
                    $select_domain.on('change', function () {
                        const domain = $(this).val();
                        renderRoutesByDomain.call(dialog, domain);

                        $d.trigger('resize');

                        // TOGGLE CHECKBOX
                        $d.find('.js-theme-checkbox').on('change', function () {
                            const count_checked = checkedLength();
                            const $checkbox = $(this);

                            disableSubmitIf(count_checked === 0);

                            $checkbox.data('used-theme-mobile', this.checked);
                            if (!$d.find('[name="mobile_only"]').is(':checked')) {
                                $checkbox.data('used-theme', this.checked);
                            }

                            const count = $d.find('.js-theme-checkbox:enabled').length;
                            $use_all_settlements.prop('checked', count_checked === count);

                            const $tr = $checkbox.closest('tr');
                            updateChildrenCheckboxes($tr, this.checked, !$tr.data('is-blockpage'));
                            disableSubmitIf(checkedLength() === 0);
                        });

                        $d.find('tr[data-level="0"]').each(function () {
                            const $tr = $(this);
                            if (!$tr.data('is-blockpage')) {
                                updateChildrenCheckboxes($tr, $tr.find('.js-theme-checkbox').is(':checked'), true);
                            }
                        });
                    });
                    // TOGGLE CHECKBOXES
                    $use_all_settlements.on('change', function () {
                        const is_checked = $(this).is(':checked');
                        $d.find('label:not(.disabled) .js-theme-checkbox:enabled').prop('checked', is_checked);
                        disableSubmitIf(checkedLength() === 0 || !is_checked);
                    });
                    // MOBILE ONLY
                    $d.find('[name="mobile_only"]').on('change', function () {
                        const is_mobile_only = this.checked;
                        const use_all = $use_all_settlements.prop('checked');
                        $d.find('.js-theme-checkbox[data-used-theme-mobile]:enabled').each(function () {
                            const $checkbox = $(this);
                            $checkbox
                                .prop('checked', use_all || $checkbox.data(is_mobile_only ? 'used-theme-mobile' : 'used-theme'))
                                .closest('label').toggleClass(
                                    'disabled',
                                    $checkbox.attr(is_mobile_only ? 'data-used-theme-mobile' : 'data-used-theme') === 'true'
                                );
                        });
                    });

                    // INIT
                    ((domain) => {
                        $select_domain.val(domain).change();
                        $use_all_settlements.prop('checked', !that.has_theme_usage);
                        disableSubmitIf(checkedLength() === 0);
                    })(that.current_domain || Object.keys(that.data.settlements_by_domain)[0]);

                    // SUBMIT
                    const $form = $d.find('form'),
                        $footer = $d.find('.dialog-footer-inner');
                    $form.on('submit', function (e) {
                        e.preventDefault();
                        $footer.find('.state-error-hint').remove();
                        disableSubmitIf(true);
                        $.post(href, $(this).serialize(), function (response) {
                            if (response.status == 'ok') {
                                location.href = that.design_url + 'theme=' + response.data.theme + '&domain=' + encodeURIComponent(response.data.domain) + '&route=' + response.data.route;
                                location.reload();
                            } else if (response.errors) {
                                $footer.append($('<span class="state-error-hint"></span>').html(response.errors));
                            }
                            disableSubmitIf(false);
                        }, "json");
                    })
                }
            });
        });

        function renderRoutesByDomain (domain) {
            if (!domain) {
                noRoutes(this.$wrapper);
                return;
            }

            const { settlements_by_domain } = that.data;
            const { main_page, blockpages, sitemap_apps, settings_apps, has_not_support_theme } = settlements_by_domain[domain];

            $('#js-alert-has-not-support-theme').toggleClass('hidden', !has_not_support_theme);
            $tbody.empty();

            // first row
            if (main_page) {
                if (main_page.page_type === 'blockpage') {
                    appendPage(main_page)
                } else {
                    appendRoute(main_page)
                }
            }

            if (blockpages) {
                blockpages.forEach(p => appendPage(p));
            }

            if (sitemap_apps) {
                sitemap_apps.forEach(r => appendRoute(r));
            }

            // apps from settings
            if (settings_apps) {
                $tbody.append(`
                    <tr>
                        <td colspan="2" style="background: var(--background-color-blank);">
                            <div class="align-left semibold custom-mt-12">
                                <span>${that.locales['apps_outside_sitemap_title']}</span>
                                <span data-wa-tooltip-content="${that.locales['apps_outside_sitemap_hint']}">
                                    <i class="fas fa-question-circle fa-sm text-light-gray"></i>
                                </span>
                            </div>
                        </td>
                    </tr>
                `);
                $tbody.find('[data-wa-tooltip-content]').waTooltip();
                settings_apps.forEach(appendRoute);
            }

            noRoutes(this.$wrapper);
        }

        function appendRoute (route) {
            const $row = $(that.templates.using_dialog_theme_row);
            const $checkbox = $row.find('.js-theme-checkbox');

            if (route.theme_not_supported) {
                $row.find('.js-name').parent().addClass('opacity-50');
                $checkbox.parent().remove();
            } else {
                $checkbox
                    .attr('name', `routes[${route.route_id}]`)
                    .prop('disabled', !!route.app.disabled);
                if (that.has_theme_usage) {
                    $checkbox
                        .prop('checked', route.used_theme)
                        .data('used-theme', route.used_theme).attr('data-used-theme', route.used_theme)
                        .data('used-theme-mobile', route.used_theme_mobile).attr('data-used-theme-mobile', route.used_theme_mobile)
                        .closest('label').toggleClass('disabled', route.used_theme)
                } else if (route.app.disabled) {
                    $checkbox.prop('checked', false);
                }
                $row.find('.js-theme-no-support').remove();
            }

            $row.find('.js-name').text(route._name);

            if (route.app.icon && route.app.icon['16']) {
                $row.find('.js-app-icon img').attr('src', wa_url + route.app.icon['16']);
            } else {
                $row.find('.js-app-icon img').replaceWith('<i class="fas fa-question text-gray"></i>');
            }

            showUsedThemes($row, route.theme_names)
            $row.attr('data-level', 0);
            $tbody.append($row);

            if (Array.isArray(route.pages)) {
                route.pages.forEach(page => appendPage(page, route, 1));
            }
        }

        function appendPage (page, route = null, level = 0) {
            const $row = $(that.templates.using_dialog_theme_row);
            const $checkbox = $row.find('.js-theme-checkbox');

            if (route) {
                // htmlpage
                if (route.theme_not_supported) {
                    $row.find('.js-name').parent().addClass('opacity-50');
                    $checkbox.parent().remove();
                } else {
                    $row.find('.js-theme-no-support').remove();
                    $checkbox
                        .prop('checked', !!route.used_theme)
                        .prop('disabled', true)
                        .closest('label').toggleClass('disabled', true)
                }
            } else {
                //blockpage
                $row.data('is-blockpage', 1);
                $row.find('.js-theme-no-support').remove();

                $checkbox
                    .attr('name', `blockpages[${page.id}]`)
                    .prop('checked', !!page.used_theme)
                    .data('used-theme', page.theme).attr('data-used-theme', page.theme)
                    .closest('label').toggleClass('disabled', page.used_theme)
            }

            $row.find('.js-name').text(page.name);
            $row.attr('data-level', level);

            if (level > 0) {
                $row.find('.js-app-icon').remove();

                const pl = (level > 1 ? 2 : 2.625) * level;
                $row.children(':first').css('padding-left', `${pl}rem`);
            }

            showUsedThemes($row, page.theme_names);

            $tbody.append($row);

            if (Array.isArray(page.children)) {
                page.children.forEach(page => appendPage(page, route, level + 1));
            }
        }

        function showUsedThemes($row, theme_names) {
            if (!Array.isArray(theme_names)) {
                return;
            }
            const getDeviceIcon = (index) => {
                if (theme_names.length === 1) {
                    return '';
                }
                return `<i class="fas fa-${(index > 0 ? 'mobile-alt' : 'desktop')} fa-xs custom-ml-4"></i>`;
            };
            theme_names.forEach((name, i) => {
                if (name) {
                    name = `<i class="fas fa-check fa-xs custom-mr-4"></i>${name}`;
                } else {
                    name = `<i class="fas fa-exclamation-triangle fa-sm text-orange custom-mr-4"></i><span class="text-red">${that.locales.theme_not_installed}</span>`;
                }
                name += getDeviceIcon(i);
                $row.find('.js-used-themes').append(`<div>${name}</div>`);
            });
        }

        function updateChildrenCheckboxes($tr, selected = false, with_disabled = false) {
            const current_level = $tr.data('level');
            const $rows = $tr.nextUntil('tr[data-level="0"]').filter(function () {
                return $(this).data('level') > current_level;
            });

            $rows.find(`${with_disabled ? '' : 'label:not(.disabled) '}.js-theme-checkbox`).prop('checked', selected);
        }

        function noRoutes($dialog) {
            $dialog.find('.js-wa-empty-site-map-hide').toggleClass('hidden', !!$tbody.find('tr').length);
            $dialog.find('.js-wa-empty-site-map-show').toggleClass('hidden', !$tbody.find('tr').length);
            if (!$tbody.find('tr').length) {
                $dialog.find('[type="submit"]').prop('disabled', true);
            }
            if ($dialog.find('label:not(.disabled) .js-theme-checkbox:enabled:checked').length) {
                $dialog.find('[type="submit"]').prop('disabled', false);
            }
        }
    };

    WAThemeSettings.prototype.initAnchorLink = function() {
        var that = this;

        // Go to divider
        that.$anchors.on('click', '.js-anchor-item', function (e) {
            e.preventDefault();
            var divider_id = $(this).data('divider-id'),
                $divider = that.$form.find('div[data-divider-id="'+ divider_id +'"][data-divider-level="1"]');

            that.expandGroup($divider);

            that.$theme_navigation.trigger("is_anchor_set");

            $('html, body').animate({ scrollTop: $divider.offset().top });
        });

        // Go to other block
        that.$anchors.on('click', '.js-other-anchor-item', function (e) {
            e.preventDefault();

            var other_block_id = $(this).data('other-id'),
                $other_block = that.$wrapper.find('.js-theme-other-data[data-id="'+ other_block_id +'"]');

            that.expandOtherBlock($other_block);

            that.$theme_navigation.trigger("is_anchor_set");

            $('html, body').animate({ scrollTop: $other_block.offset().top });
        });
    };

    WAThemeSettings.prototype.initThemeDelete = function() {
        var that = this,
            $link = that.$wrapper.find('.js-theme-delete'),
            href = "?module=design&action=themeDelete";

        $link.on('click', function (e) {
            e.preventDefault();
            const $self = $(this);

            if (that.theme_routes.length || that.has_child_themes) {
                const $wrapper = that.$wrapper.find('#wa-theme-blocking-removal-dialog');
                $.waDialog({ $wrapper });

                return false;
            }

            if ($self.prop('disabled')) {
                return false;
            }

            $.waDialog({
                header: `<h3>${that.locale.are_you_sure}</h3>`,
                content: $self.data('confirm'),
                footer: `<div>
                    <button class="js-success-action button red">${that.locale.delete}</button>
                    <button class="js-dialog-close button light-gray">${that.locale.cancel}</button>
                </div>`,
                onOpen: function($d, d) {
                    const $footer = $d.find('.dialog-footer').addClass('flexbox middle wrap space-8');
                    const $submit = $footer.find('.js-success-action');

                    $d.find('.js-success-action').on("click", function(e) {
                        e.preventDefault();

                        $footer.find('.state-error-hint').remove()
                        $submit.prop('disabled', true);

                        $.post(href, { theme: that.theme_id }, function (response) {
                            $submit.prop('disabled', false);

                            if (response.status === 'ok') {
                                if(response.data.theme_id) {
                                    $('#wa-theme-block-' + response.data.theme_id).remove();
                                    $('#wa-theme-list-' + response.data.theme_id).remove();
                                }
                                $('#wa-theme-list a').each(function () {
                                    if ($(this).attr('href').indexOf('theme=' + that.theme_id) != -1) {
                                        $(this).parent().remove();
                                    }
                                });

                                if ($('.wa-theme-select-menu').is(':visible')) {
                                    $('#wa-theme-list li:first a').trigger('click');
                                } else {
                                    const themes_link = $('a.wa-themes-link.button:first').attr('href');
                                    location.href = themes_link;
                                    location.reload();
                                }

                                d.close();
                            } else if (response.errors) {
                                $footer.append($('<span class="state-error-hint"></span>').html(response.errors));
                            }
                        }, "json");
                        return false;
                    });
                }
            });

            return false;
        });
    };

    WAThemeSettings.prototype.initSettingsSearch = function() {
        var that = this,
            timer = null,
            $search_input = that.$search_input,
            $result_min_symbol = that.$wrapper.find('.js-search-min-symbol'),
            $result_label = that.$wrapper.find('.js-search-result'),
            $no_result_label = that.$wrapper.find('.js-search-no-result');

        let $theme_actions = that.$wrapper.find('.js-theme-actions'),
            $theme_info_section = that.$wrapper.find('.js-theme-info-section'),
            $theme_settings_list = $('.js-theme-settings-list');

        const class_sign_result = 'js-search-result',
              class_expand_group_settings = '.js-group-all-settings';

        // Show all group settings in search mode
        that.$wrapper.on('click', class_expand_group_settings, function () {
            var $parent = $(this).parents('[data-divider-id]');

            $(this).find('.js-icon').toggleClass('fa-chevron-down fa-chevron-right');

            // show hidden settings
            $parent.find('.js-search-item:not(.'+class_sign_result+')').toggle();
        });

        $search_input.on('input', function (e) {
            var q = $.trim($(this).val());

            that.setExpandAllItems();

            timer && clearTimeout(timer);
            timer = setTimeout(function() {
                settingSearch(q);
            }, 400);
        });

        function settingSearch(query) {
            var $settings_list = that.$settings_list.show(),
                class_finded_group ='.fields-group.selected',
                filter = new RegExp(query, 'i'),
                query_length = query.length,
                small_query = query_length < 3,
                empty_query = query_length === 0,
                results = false;

            $settings_list.find(class_expand_group_settings).remove();
            $settings_list.find(class_finded_group).removeClass('selected');
            $result_label.hide();
            $no_result_label.hide();
            $result_min_symbol.hide();

            $theme_actions.hide();
            $theme_info_section.hide();
            that.$wrapper.find('.js-theme-other-data').hide();


            if (empty_query || small_query) {
                $settings_list.find('.selected').removeClass('selected').removeAttr('style');
            }
            // Expand all global dividers on empty query
            if (empty_query) {
                that.$wrapper.find('.js-theme-other-data').show();
                $theme_actions.show();
                $theme_info_section.show();

                $settings_list.find('.js-search-item-name .highlighted').removeClass('highlighted');
                $settings_list.find('.js-search-item').show();
                $theme_settings_list.find('.selected > a').trigger('click');
                $theme_settings_list.find('a').show();
                that.$bottombar.hide();
                return;
            }

            if (small_query) {
                $result_min_symbol.show();
                that.$bottombar.hide();
                return;
            }

            $settings_list.find('.js-search-item').each(function () {
                var $item = $(this),
                    $parent_group = $item.closest('.fields-group[data-divider-id]'),
                    $closest_parent = $item.closest('.js-settings-group'),
                    item_name = $item.data('name'),
                    $item_search_name = $item.find('.js-search-item-name'),
                    data_search = '' + $item.data('search'),
                    matched = null;


                if (filter) {
                    matched = data_search.match(filter);
                }

                if (matched) {
                    $item.addClass(class_sign_result).show();

                    $item.parents('.js-settings-group')
                        .siblings('.js-divider-name')
                        .addClass(class_sign_result)
                        .show(); // Show all parents divider names

                    if ($item.attr('data-divider-level') || $closest_parent.attr('data-divider-level')) {
                        $parent_group.toggleClass('selected', !!matched);

                        if(!$parent_group.children(class_expand_group_settings).length) {
                            $parent_group.children('.js-divider-name').after(that.templates.toggle_group_all_settings);
                        }
                    }

                    let match_value = $("<div />").text(matched[0]).html();
                    item_name = item_name.replace(filter, '<span class="highlighted">' + match_value + '</span>');
                } else {
                    $item.hide();
                    $item.removeClass(class_sign_result);
                }

                $item_search_name.html(item_name);
            });

            // find results
            if($settings_list.find(class_finded_group).length > 0) {
                results = true;
            }

            if (results) {
                // leave menu items which contains search query
                let $divider_id = $settings_list.find('> .selected');
                $theme_settings_list.find('a').hide();
                $divider_id.each(function () {
                    let id = this.dataset.dividerId;
                    $theme_settings_list.find(`a[data-divider-id="${id}"]`).show();
                })

                $result_label.show();
                that.$bottombar.show();
            } else {
                $no_result_label.show();
                that.$bottombar.hide();
            }
        }
    };

    WAThemeSettings.prototype.initInvisibleSettings = function() {
        var that = this,
            $checkbox = that.$wrapper.find('.js-show-invisible-settings'),
            $wrapper = that.$wrapper.find('.js-hidden-settings-wrapper'),
            $hidden_settings = that.$form.find('.invisible-setting');

        if ($hidden_settings.length) {
            $wrapper.removeAttr('style');
        }

        $checkbox.on('change', function () {
            var is_checked = $checkbox.is(':checked');

            $hidden_settings.each(function () {
                if (is_checked) {
                    $(this).removeClass('invisible-setting');
                } else {
                    $(this).addClass('invisible-setting');
                }
            });
        });
    };

    WAThemeSettings.prototype.initExpandCollapseGroups = function() {
        var that = this,
            $dividers = that.$global_dividers,
            $other_blocks = that.$other_blocks,
            expanded_group = localStorage.getItem(that.theme_storage_key);

        // If the design theme is not used or it does not provide settings, then there’s no need to
        if (!that.$theme_navigation.length) {
            return false;
        }

        var fixedBlock = initFixedBlock();
        fixedBlock.is_disabled = true;

        if (expanded_group === that.expand_all_storage_value) {
            that.setCollapseAllItems();
            disableFixedBlock(false);
        } else {
            that.setExpandAllItems();
            disableFixedBlock(true);
        }

        // Expand all
        that.$theme_navigation.on('click', '.'+ that.classes.expand_all, function () {
            that.setCollapseAllItems();

            $dividers.each(function () {
                that.expandGroup($(this), true);
            });

            $other_blocks.each(function () {
                that.expandOtherBlock($(this), true);
            });

            localStorage.setItem(that.theme_storage_key, that.expand_all_storage_value);

            disableFixedBlock(false);
        });

        // Collapse all
        that.$theme_navigation.on('click', '.'+ that.classes.collapse_all, function (e) {
            that.setExpandAllItems();

            $dividers.each(function (index, divider) {
                that.collapseGroup($(divider))
            });

            $other_blocks.each(function () {
                that.collapseOtherBlock($(this), true);
            });

            localStorage.removeItem(that.theme_storage_key);

            disableFixedBlock(true);
        });

        // Expand divider
        that.$form.on('click', '.'+ that.classes.divider_expand, function (e) {
            e.preventDefault();
            var $divider = $(this).parents('.js-theme-setting-divider');
            that.expandGroup($divider);
            $('html, body').animate({ scrollTop: $divider.offset().top });
        });

        // Collapse divider
        that.$form.on('click', '.'+ that.classes.divider_collapse, function (e) {
            e.preventDefault();
            var $divider = $(this).parents('.js-theme-setting-divider');
            that.collapseGroup($divider);

            localStorage.removeItem(that.theme_storage_key);
        });

        that.$theme_navigation.on("is_anchor_set", function() {
            disableFixedBlock(true);
        });

        function disableFixedBlock(disable) {
            fixedBlock.is_disabled = !!disable;
            $(window).trigger("scroll");
        }

        function initFixedBlock() {
            /**
             * @class FixedBlock
             * @description used for fixing form buttons
             * */
            var FixedBlock = ( function($) {

                FixedBlock = function(options) {
                    var that = this;

                    // DOM
                    that.$window = $(window);
                    that.$wrapper = options["$section"];
                    that.$wrapperW = options["$wrapper"];
                    that.$form = that.$wrapper.parents('form');

                    // VARS
                    that.type = (options["type"] || "bottom");
                    that.lift = (options["lift"] || 0);

                    // DYNAMIC VARS
                    that.offset = {};
                    that.$clone = false;
                    that.is_fixed = false;
                    that.is_disabled = false;

                    // INIT
                    that.initClass();
                };

                FixedBlock.prototype.initClass = function() {
                    var that = this,
                        $window = that.$window,
                        resize_timeout = 0;

                    $window.on("resize", function() {
                        clearTimeout(resize_timeout);
                        resize_timeout = setTimeout( function() {
                            that.resize();
                        }, 100);
                    });

                    $window.on("scroll", watcher);

                    that.$wrapper.on("resize", function() {
                        that.resize();
                    });

                    that.$form.on("input", function () {
                        that.resize();
                    });

                    that.init();

                    function watcher() {
                        var is_exist = $.contains($window[0].document, that.$wrapper[0]);
                        if (is_exist) {
                            if (!that.is_disabled) {
                                that.onScroll($window.scrollTop());
                            } else {
                                that.clear();
                            }
                        } else {
                            $window.off("scroll", watcher);
                        }
                    }

                    that.$wrapper.data("block", that);
                };

                FixedBlock.prototype.init = function() {
                    var that = this;

                    if (!that.$clone) {
                        var $clone = $("<div />").css("margin", "0");
                        that.$wrapper.after($clone);
                        that.$clone = $clone;
                    }

                    that.$clone.hide();

                    var offset = that.$wrapper.offset();

                    that.offset = {
                        left: offset.left,
                        top: offset.top,
                        width: that.$wrapper.outerWidth(),
                        height: that.$wrapper.outerHeight()
                    };
                };

                FixedBlock.prototype.resize = function() {
                    var that = this;

                    switch (that.type) {
                        case "top":
                            that.fix2top(false);
                            break;
                        case "bottom":
                            that.fix2bottom(false);
                            break;
                    }

                    var offset = that.$wrapper.offset();
                    that.offset = {
                        left: offset.left,
                        top: offset.top,
                        width: that.$wrapper.outerWidth(),
                        height: that.$wrapper.outerHeight()
                    };

                    that.$window.trigger("scroll");
                };

                /**
                 * @param {Number} scroll_top
                 * */
                FixedBlock.prototype.onScroll = function(scroll_top) {
                    var that = this,
                        window_w = that.$window.width(),
                        window_h = that.$window.height();

                    // update top for dynamic content
                    that.offset.top = (that.$clone && that.$clone.is(":visible") ? that.$clone.offset().top : that.$wrapper.offset().top);

                    switch (that.type) {
                        case "top":
                            var use_top_fix = (that.offset.top - that.lift < scroll_top);

                            that.fix2top(use_top_fix);
                            break;
                        case "bottom":
                            var use_bottom_fix = (that.offset.top && scroll_top + window_h < that.offset.top + that.offset.height);
                            that.fix2bottom(use_bottom_fix);
                            break;
                    }

                };

                /**
                 * @param {Boolean|Object} set
                 * */
                FixedBlock.prototype.fix2top = function(set) {
                    var that = this,
                        fixed_class = "is-top-fixed";

                    if (set) {
                        that.$clone.css({
                            height: that.$wrapper.outerHeight()
                        }).show();

                        that.$wrapper
                            .css({
                                position: "fixed",
                                top: that.lift,
                                left: that.offset.left,
                                width: that.$clone.width()
                            })
                            .addClass(fixed_class);

                    } else {
                        that.$wrapper.removeClass(fixed_class).removeAttr("style");
                        that.$clone.removeAttr("style").hide();
                    }

                    that.is_fixed = !!set;
                };

                /**
                 * @param {Boolean|Object} set
                 * */
                FixedBlock.prototype.fix2bottom = function(set) {
                    var that = this,
                        fixed_class = "is-bottom-fixed";

                    if (set) {
                        that.$clone.css({
                            height: that.$wrapper.outerHeight()
                        }).show();

                        that.$wrapper
                            .css({
                                position: "fixed",
                                bottom: 0,
                                left: that.offset.left,
                                width: that.$clone.width()
                            })
                            .addClass(fixed_class);

                    } else {
                        that.$wrapper.removeClass(fixed_class).removeAttr("style");
                        that.$clone.removeAttr("style").hide();
                    }

                    that.is_fixed = !!set;
                };

                FixedBlock.prototype.clear = function() {
                    var that = this;

                    that.$wrapper.removeClass("is-top-fixed").removeClass("is-bottom-fixed").removeAttr("style");
                    that.$clone.removeAttr("style").hide();
                };

                return FixedBlock;

            })(jQuery);

            return new FixedBlock({
                $wrapper: that.$theme_navigation.closest(".wa-theme-content"),
                $section: that.$theme_navigation,
                type: "top"
            });
        }
    };

    WAThemeSettings.prototype.initSettingsControl = function () {
        var that = this;

        // Delete image
        that.$wrapper.on('click', 'a.delete-image', function () {
            const $wrapper = $(this).closest('div.value');
            $wrapper.find('.image').remove();
            $wrapper.find("input:hidden,input:file").val('').trigger('change');
            return false;
        });

        // Select image
        that.$wrapper.on('click', '.wa-theme-image-select a', function () {
            var li = $(this).parent(),
                ul = li.parent();

            ul.find('li.selected').removeClass('selected');
            li.addClass('selected');
            ul.next('input').val(li.data('value'));
            return false;
        });

        var input2textarea = function(input) {
            var p = input.parent(),
                rm = false;

            if (!p.length) {
                p = $('<div></div>');
                p.append(input);
                rm = true;
            }
            var val = input.val(),
                html = p.html();

            html = html.replace(/value(\s*?=\s*?['"][\s\S]*?['"])*/, '');
            html = html.replace(/type\s*?=\s*?['"]text['"]/, '');
            html = html.replace('input', 'textarea');
            html = html.replace(/(\/\s*?>|>)/, '></textarea>');


            if (rm) {
                p.remove();
            }

            return $(html).val(val);
        };

        var textarea2input = function(textarea) {
            var p = textarea.parent(),
                rm = false;

            if (!p.length) {
                p = $('<div></div>');
                p.append(textarea);
                rm = true;
            }
            var val = textarea.val(),
                html = p.html();

            html = html.replace('textarea', 'input type="text"');
            html = html.replace('</textarea>', '');

            if (rm) {
                p.remove();
            }

            return $(html).val(val);
        };

        that.$wrapper.find('.flexible').each(function () {
            var timeout = 250,
                threshold = 50,
                height = 45,
                timer_id = null,
                field = $(this);

            var onFocus = function() {
                this.selectionStart = this.selectionEnd = this.value.length;
            };
            var handler = function() {
                if (timer_id) {
                    clearTimeout(timer_id);
                    timer_id = null;
                }
                timer_id = setTimeout(function() {
                    var val = field.val();
                    if (val.length > threshold && field.is('input')) {
                        var textarea = input2textarea(field);
                        textarea.css('height', height);
                        field.replaceWith(textarea);
                        field = textarea;
                        field.focus();
                    } else if (val.length <= threshold && field.is('textarea')) {
                        var input = textarea2input(field);
                        input.css('height', '');
                        field.replaceWith(input);
                        field = input;
                        field.focus();
                    }
                }, timeout);
            };

            var p = field.parent();
            p.off('keydown', '#' + field.attr('id')).on('keydown', '#' + field.attr('id'), handler);
            p.off('focus', '#' + field.attr('id')).on('focus', '#' + field.attr('id'), onFocus);
        });

        // Color selectors
        that.$form.find(".js-theme-color-select").on('click', 'li', function() {
            const $li = $(this);
            const $wrapper = $li.closest('.value');
            const value = $li.data('value');
            const $picker_block = $wrapper.find('.color-picker');

            if ($li.attr('data-picker') === '') {
                $picker_block.slideToggle(200);
            }else{
                $picker_block.slideUp(200);
            }
            $li.addClass('selected').siblings().removeClass('selected');
            $wrapper.find('input.color').val(value).change();
            that.$button.removeClass('green').addClass('yellow');
        });

        // Colorpickers
        that.$form.find('.color').each(function() {
            var $input = $(this);
            var $replacer = $('<span class="color-replacer icon" style="color: #'+$input.val().substr(1)+'"><i class="fas fa-circle fa-2x"></i></span>').insertAfter($input),
                $picker = $('<div style="display:none;" class="color-picker"></div>').insertAfter($replacer),
                farbtastic = $.farbtastic($picker, function(color) {
                    $replacer.css('color', color);
                    $input.val(color);
                    if (timer_id) {
                        clearTimeout(timer_id);
                    }
                    timer_id = setTimeout(function() {
                        $input.change();
                    }, 90);
                });

            farbtastic.setColor('#'+$input.val());

            $replacer.click(function() {
                $picker.slideToggle(200);
                return false;
            });

            var timer_id;
            $input.unbind('keydown').bind('keydown change', function(e) {
                if (timer_id) {
                    clearTimeout(timer_id);
                }
                timer_id = setTimeout(function() {
                    farbtastic.setColor($input.val());
                }, 90);
            });

            $picker.on('click', function () {
                that.$button.removeClass('green').addClass('yellow');
            });
        });

        that.initImageScaleControl();

        // display uploaded image
        const $upload_control = that.$form.find(".upload-control");
        $upload_control.waUpload();
        $upload_control.on('change', function(e) {
            const input = e.target;
            const file = input?.files?.[0];
            const triggerUpdate = () => $(input).trigger('update');
            if (!file) {
                triggerUpdate();
                return;
            }

            const $control = $(this);
            const $prev_img_wrapper = $control.next('.image');
            if ($prev_img_wrapper.length) {
                const src = $prev_img_wrapper.find('img').attr('src');
                URL.revokeObjectURL(src);
                $prev_img_wrapper.remove();
            }

            if (input.accept && !input.accept.split(',').includes(file.type)) {
                triggerUpdate();
                return;
            }
            $control.find('.filename').remove();

            const preview_url = URL.createObjectURL(file);
            const $img_wrapper = $(that.templates.image_control);

            $img_wrapper.find('img').attr('src', preview_url);

            $control.after($img_wrapper);

            triggerUpdate();
        });
    };

    WAThemeSettings.prototype.initImageScaleControl = function() {
        const that = this;
        const min_width = 24;

        const checkRetinaRecommendation = (max_width, natural_width, changed_width) => {
            const displayed_width = Math.max(min_width, Math.min(changed_width, max_width));
            return {
                can_reduce_scale: natural_width >= min_width * 2,
                show_retina_hint: natural_width > 0 && natural_width < 2 * displayed_width,
                recommended_width: Math.min(Math.ceil(natural_width / 2), max_width),
                recommended_retina_width: Math.ceil(2 * displayed_width)
            };
        };

        const initImageScale = function() {
            const $image_scale = $(this);
            const $image_name = $image_scale.data("image-name");
            const $target_image_input = that.$form.find(`[name="${$image_name}"]`);

            if (!$target_image_input.length) {
                console.error('No image: ' + $image_name);
                return;
            }

            const max_width = $target_image_input.data("max-width");
            if (!max_width) return;

            const half_max_width = Math.ceil(max_width / 2);
            const $field = $image_scale.closest('.field');
            const $input = $image_scale.find('input');
            const $slider_wrapper = $image_scale.find(".slider-wrapper");

            const $notice = $image_scale.find('.js-image-scale-retina');
            const $notice_reduce = $notice.find('.js-image-scale-retina-reduce');
            const $notice_width = $notice.find('.js-image-scale-width');
            const $notice_retina_width = $notice.find('.js-image-scale-retina-width');

            let $slider = null;

            const isInvalidWidth = (value) => {
                const num = parseInt(value);
                return isNaN(num) || num < min_width || num > half_max_width;
            };

            const normalizeWidth = (value) => {
                const num = parseInt(value);
                if (isNaN(num)) return min_width;
                return Math.max(min_width, Math.min(num, half_max_width));
            };

            const setVisibility = (visible) => {
                $field.toggleClass('hidden', !visible);
            };

            const updateNotice = (result) => {
                $notice.toggleClass('hidden', !result.show_retina_hint);
                $notice_reduce.toggleClass('hidden', !result.can_reduce_scale);
                $notice_width.text(result.recommended_width);
                $notice_retina_width.text(result.recommended_retina_width);
            };

            const handle = async (is_image_changed = false) => {
                const $image = $target_image_input.closest('.value').find('img').first();
                const src = $image.attr('src');
                const visible = !!src;

                setVisibility(visible);
                if (!visible) {
                    $input.val('');
                    return;
                }

                const initial_width = $input.val();
                const invalid_width = isInvalidWidth(initial_width);
                if (!invalid_width) {
                    $image.css('width', `${initial_width}px`);
                }

                await new Promise((resolve) => $image[0].complete ? resolve() : $image.one('load', resolve));

                const res = await fetch(src, { credentials: 'same-origin' });
                const is_svg = (res.headers.get('content-type') || '').toLowerCase().includes('image/svg+xml');
                res.body?.cancel();

                const natural_width = $image.prop('naturalWidth');
                const current_max = Math.min(natural_width || half_max_width, half_max_width);

                let raf_id = null;
                const applyImageWidth = (width) => {
                    if (raf_id) cancelAnimationFrame(raf_id);
                    raf_id = requestAnimationFrame(() => {
                        $image.css('width', `${Math.ceil(width)}px`);
                    });
                };

                const updateRetinaRecommendation = (changed_width) => {
                    const result = checkRetinaRecommendation(half_max_width, natural_width, changed_width);
                    if (result.can_reduce_scale) {
                        applyImageWidth(changed_width);
                    }
                    if (is_svg) {
                        $notice.addClass('hidden');
                    } else {
                        updateNotice(result);
                    }
                };

                // slider handler
                $slider_wrapper.empty();
                $slider = $('<div class="slider">').waSlider({
                    $input_max: $input,
                    hide: { min: true, max: false },
                    limit: { min: min_width, max: current_max },
                    move: (values) => {
                        const val = normalizeWidth(values[1]);
                        $input.val(val).trigger('input');
                        updateRetinaRecommendation(val);
                    },
                    stop: () => {
                        $input.trigger('change');
                    }
                });
                $slider_wrapper.append($slider);

                // input handler
                $input
                    .prop('min', min_width)
                    .prop('max', current_max)
                    .off('input.scale change.scale')
                    .on('change.scale', (e) => {
                        const val = normalizeWidth(e.target.value);
                        $input.val(val);

                        const sliderInstance = $slider.data('slider');
                        if (sliderInstance?.setValues) {
                            sliderInstance.setValues([min_width, val]);
                        }

                        updateRetinaRecommendation(val);
                    });

                if (is_image_changed || invalid_width) {
                    $input.val(current_max);
                    updateRetinaRecommendation(current_max);

                    if (is_image_changed) {
                        $input.trigger('change');
                    }
                } else {
                    $input.val(initial_width);
                    updateRetinaRecommendation(initial_width);
                }
            };

            handle();
            $target_image_input.on('update', () => handle(true));
        };

        that.$form.find(".image-scale-control").each(initImageScale);
    };

    WAThemeSettings.prototype.initBlocksControl = function () {
        const that = this;
        const $controls = that.$form.find('.js-theme-blocks-control');
        if (!$controls.length) {
            return;
        }

        const ensureSortable = () => {
            if (typeof Sortable !== 'undefined') {
                return $.Deferred().resolve().promise();
            }
            return $.ajax({
                cache: true,
                dataType: 'script',
                url: `${that.wa_url}wa-content/js/sortable/sortable.min.js`
            });
        };

        const markDirty = () => {
            that.$button.removeClass('green').addClass('yellow');
        };

        const createEmptyOptions = () => {
            return $('<div class="hint">').text(that.locales.no_options_available);
        };

        const forEachOptions = (options, callback) => {
            if (Array.isArray(options)) {
                options.forEach(opt => callback([opt.name ?? opt.value, opt.value]));
                return;
            }
            for (const [optVal, optLabel] of Object.entries(options || {})) {
                const label = typeof optLabel === 'object' ? (optLabel.name || optVal) : optLabel;
                callback([label, optVal]);
            }
        };

        const createCheckbox = ({ sVar, isChecked = false, value = '1', preventDefault = false, id = null, label = null } = {}) => {
            const $label = $('<label>').attr('for', id);
            const $cbWrap = $('<span class="wa-checkbox">');
            const $cb = $('<input type="checkbox">')
                .toggleClass('js-block-setting-input', !preventDefault)
                .attr('data-var', sVar)
                .prop('checked', isChecked);

            if (value !== null) $cb.prop('value', value);
            if (id !== null) $cb.attr('id', id);

            $cbWrap.append($cb, '<span><span class="icon"><i class="fas fa-check"></i></span></span>');
            $label.append($cbWrap);
            if (label !== null) $label.append($('<span>').text(label));
            return $label;
        };

        const createCheckboxListControl = (inputId, sVar, sDef, value) => {
            const $checkbox_list = $('<div class="js-block-setting-input wa-theme-checkbox-list break-word">');
            $checkbox_list.attr('data-var', sVar);
            $checkbox_list.prop('value', value || '');

            const options = sDef.options || [];
            const values = value ? String(value).split(',').filter(Boolean) : [];

            const appendCheckbox = ([label, value]) => {
                const isChecked = values.includes(String(value));
                const $checkbox = createCheckbox({
                    sVar,
                    isChecked,
                    label,
                    value,
                    id: `${inputId}-${value}`,
                    preventDefault: true,
                });
                $checkbox_list.append($checkbox);
            };

            if (Object.keys(options).length) {
                forEachOptions(options, appendCheckbox);
                const $checkboxes = $checkbox_list.find(':checkbox');
                $checkboxes.off('change').on('change', () => {
                    const ids = $.map($checkboxes.filter((_,el) => el.checked), (el) => el.value).join(',');
                    $checkbox_list.prop('value', ids).change();
                });
            } else {
                $checkbox_list.append(createEmptyOptions());
            }
            return $checkbox_list;
        };

        const renderBlockSettingField = (instanceId, sVar, sDef, value, themeUrl) => {
            const type = sDef.control_type || 'text';
            if (type === 'group_divider') {
                return $('<h6 class="custom-mt-12 custom-mb-8">').text(sDef.name || sVar);
            }
            if (type === 'paragraph') {
                return $('<div class="hint custom-my-8">').html(sDef.name || '');
            }

            const $field = $('<div class="field">');
            if (sDef.invisible) {
                $field.addClass('invisible-setting');
            }
            const $name = $('<div class="name">');
            const inputId = `wa-block-${instanceId}-${sVar}`;
            if (type === 'checkbox') {
                $name.append($('<label>').attr('for', inputId).text(sDef.name || sVar));
            } else {
                $name.append($('<span>').text(sDef.name || sVar));
            }
            if (sDef.tooltip) {
                $name.append(
                    $('<span class="custom-ml-4">')
                        .attr('data-wa-tooltip-content', sDef.tooltip)
                        .append('<i class="fas fa-info-circle fa-xs"></i>')
                );
            }

            const $value = $('<div class="value">');
            const val = (value !== null && typeof value !== 'undefined') ? String(value) : String(sDef.value || '');

            if (type === 'select') {
                const $selectWrap = $('<div class="wa-select small">');
                const $select = $('<select class="js-block-setting-input text-ellipsis">').attr('data-var', sVar);
                let hasValue = false;
                forEachOptions(sDef.options, ([label, value]) => {
                    if (String(value) === val) {
                        hasValue = true;
                    }
                    const opt = new Option(label, value);
                    if (sDef.options_source && value === '') {
                        opt.disabled = true;
                    }
                    $select.append(opt);
                });
                if (hasValue) {
                    $select.val(val);
                } else if ($select[0].options.length) {
                    $select[0].selectedIndex = 0;
                }
                $value.append($selectWrap.append($select));
            } else if (type === 'radio') {
                const radioName = `wa_block_radio_${instanceId}_${sVar}`;
                for (const [optVal, optData] of Object.entries(sDef.options || {})) {
                    const optName = typeof optData === 'object' ? (optData.name || optVal) : optData;
                    const optDesc = typeof optData === 'object' ? (optData.description || '') : '';
                    const $label = $('<label class="custom-mb-8">').addClass(optDesc ? '' : 'custom-mr-16');
                    const $radioWrap = $('<span class="wa-radio">');
                    const $radio = $('<input type="radio" class="js-block-setting-input">')
                        .attr('name', radioName)
                        .attr('data-var', sVar)
                        .val(optVal)
                        .prop('checked', val === String(optVal));
                    $radioWrap.append($radio, '<span></span>');
                    $label.append($radioWrap, ' ', document.createTextNode(optName));
                    if (optDesc) {
                        $label.append($('<p class="hint custom-mb-8">').html(optDesc));
                    }
                    $value.append($label);
                };
            } else if (type === 'checkbox') {
                const isChecked = val === '1' || val === 'true' || val === 'on';
                const $checkbox = createCheckbox({ id: inputId, sVar, isChecked });
                $value.append($checkbox);
            } else if (type === 'color' || type === 'color_select') {
                if (type === 'color_select') {
                    const $ul = $('<ul class="wa-theme-color-select js-theme-color-select custom-m-0 custom-p-16 flexbox wrap space-16 middle">');
                    const optionKeys = Object.keys(sDef.options || {});
                    for (const [optColor, optLabel] of Object.entries(sDef.options || {})) {
                        const title = typeof optLabel === 'object' ? (optLabel.name || optColor) : (optLabel || optColor);
                        $ul.append(
                            $('<li class="custom-m-0">')
                                .toggleClass('selected', val === optColor)
                                .attr('data-value', optColor)
                                .attr('title', title)
                                .css('--wa-theme-color', optColor)
                        );
                    };
                    const isCustom = !optionKeys.includes(val);
                    $ul.append(
                        $('<li class="custom-m-0" data-picker>')
                            .toggleClass('selected', isCustom)
                            .attr('data-value', val)
                            .append('<i class="fas fa-eye-dropper"></i>')
                    );
                    const $pickerWrap = $('<div class="color-picker">').toggle(isCustom);
                    const $colorInput = $('<input class="color small js-block-setting-input" type="text">')
                        .attr('data-var', sVar)
                        .val(val);
                    $value.append($ul, $pickerWrap.append($colorInput));
                } else {
                    const $colorInput = $('<input class="color small js-block-setting-input" type="text">')
                        .attr('data-var', sVar)
                        .val(val);
                    $value.append($colorInput);
                }
            } else if (type === 'image_select') {
                const $ul = $('<ul class="wa-theme-image-select thumbs">');
                forEachOptions(sDef.options, ([, imgPath]) => {
                    $ul.append(
                        $('<li>')
                            .toggleClass('selected', val === imgPath)
                            .attr('data-value', imgPath)
                            .append($('<a href="#" class="transparent-sprite">').append($('<img>').attr('src', `${themeUrl}${imgPath}`)))
                    );
                });
                const $hidden = $('<input type="hidden" class="js-block-setting-input">')
                    .attr('data-var', sVar)
                    .val(val);
                $value.append($ul, $hidden);
            } else if (type === 'textarea') {
                const $textarea = $('<textarea class="width-100 small js-block-setting-input" rows="4">')
                    .attr('data-var', sVar)
                    .val(val);
                $value.append($textarea);
            } else if (type === 'checkbox_list') {
                $value.append(createCheckboxListControl(inputId, sVar, sDef, val));
            } else {
                const $input = $('<input type="text" class="longer flexible small js-block-setting-input">')
                    .attr('data-var', sVar)
                    .val(val);
                $value.append($input);
            }

            if (sDef.description) {
                $value.append($('<div class="hint">').html(sDef.description));
            }
            return $field.append($name, $value);
        };

        const initCardWidgets = ($card) => {
            if ($card.find('[data-wa-tooltip-content]').length && typeof $.fn.waTooltip === 'function') {
                $card.find('[data-wa-tooltip-content]').waTooltip();
            }

            $card.find('.js-theme-color-select').on('click', 'li', function () {
                const $li = $(this);
                const $valueWrap = $li.closest('.value');
                const colorVal = $li.data('value');
                const $pickerBlock = $valueWrap.find('.color-picker');
                if ($li.attr('data-picker') === '') {
                    $pickerBlock.slideToggle(200);
                } else {
                    $pickerBlock.slideUp(200);
                }
                $li.addClass('selected').siblings().removeClass('selected');
                $valueWrap.find('input.color').val(colorVal).trigger('change');
            });

            $card.find('.color').each(function () {
                const $input = $(this);
                if (!$.farbtastic) {
                    return;
                }
                const currentVal = $input.val() || '#000000';
                const $replacer = $('<span class="color-replacer icon">')
                    .css('color', currentVal.startsWith('#') ? currentVal : '#' + currentVal)
                    .append('<i class="fas fa-circle fa-2x"></i>')
                    .insertAfter($input);
                const $picker = $('<div style="display:none;" class="color-picker"></div>').insertAfter($replacer);
                let timerId = null;
                const farbtastic = $.farbtastic($picker, function (color) {
                    $replacer.css('color', color);
                    $input.val(color);
                    if (timerId) {
                        clearTimeout(timerId);
                    }
                    timerId = setTimeout(function () {
                        $input.trigger('change');
                    }, 90);
                });
                farbtastic.setColor(currentVal.startsWith('#') ? currentVal : '#' + currentVal);
                $replacer.on('click', function () {
                    $picker.slideToggle(200);
                    return false;
                });
                $input.on('keydown change', function () {
                    if (timerId) {
                        clearTimeout(timerId);
                    }
                    timerId = setTimeout(function () {
                        farbtastic.setColor($input.val());
                    }, 90);
                });
            });

            $card.find('.wa-theme-image-select').on('click', 'a', function (e) {
                e.preventDefault();
                const $li = $(this).parent();
                const $ul = $li.parent();
                $ul.find('li.selected').removeClass('selected');
                $li.addClass('selected');
                $ul.next('input.js-block-setting-input').val($li.data('value')).trigger('change');
            });
        };

        $controls.each(function () {
            const $control = $(this);
            const $hiddenInput = $control.find('.js-theme-blocks-value').first();
            const $list = $control.find('.js-blocks-list').first();
            const $emptyHint = $control.find('.js-blocks-empty').first();
            const $addDropdown = $control.find('.js-blocks-add-dropdown').first();
            const $addMenu = $control.find('.js-blocks-add-menu').first();
            const themeUrl = $control.data('themeUrl') || '';

            let blocksConfig = $control.data('blocksConfig');
            if (typeof blocksConfig === 'string') {
                try {
                    blocksConfig = JSON.parse(blocksConfig);
                } catch (e) {
                    blocksConfig = {};
                }
            }
            blocksConfig = blocksConfig || {};

            let savedItems = [];
            try {
                savedItems = JSON.parse($hiddenInput.val() || '[]');
            } catch (e) {
                savedItems = [];
            }
            if (!Array.isArray(savedItems)) {
                savedItems = [];
            }

            const collectItems = () => {
                const items = [];
                $list.children('.wa-theme-block-card').each(function () {
                    const $card = $(this);
                    const state = $card.data('blockState');
                    if (state) {
                        items.push({
                            id: state.id,
                            type: state.type,
                            settings: $.extend({}, state.settings)
                        });
                    }
                });
                return items;
            };

            let sortableInstance = null;
            const syncControlsState = () => {
                const items = collectItems();
                const count = items.length;
                $emptyHint.toggle(count === 0);

                const typeCounts = {};
                items.forEach((item) => {
                    typeCounts[item.type] = (typeCounts[item.type] || 0) + 1;
                });

                $addMenu.find('.js-blocks-add-item').each(function () {
                    const $link = $(this);
                    const blockType = $link.data('blockType');
                    const max = blocksConfig[blockType] && blocksConfig[blockType].max ? parseInt(blocksConfig[blockType].max, 10) : 0;
                    const isLimitReached = max > 0 && (typeCounts[blockType] || 0) >= max;
                    $link.toggleClass('is-disabled', isLimitReached);
                    $link.closest('li').toggleClass('disabled', isLimitReached);
                });

                const sortEnabled = count > 1;
                $list.find('.js-sort-handle').toggleClass('is-disabled', !sortEnabled);
                if (sortableInstance) {
                    sortableInstance.option('disabled', !sortEnabled);
                }
            };

            const syncValue = (dirty = true) => {
                const items = collectItems();
                $hiddenInput.val(JSON.stringify(items));
                syncControlsState();
                if (dirty) {
                    markDirty();
                }
            };
            $control.data('syncBlocksValue', syncValue);

            const toggleCardBody = ($card, show) => {
                const $body = $card.find('.js-block-body').first();
                const $editBtn = $card.find('.js-edit-link').first();
                const $collapseBtn = $card.find('.js-cancel-edit-link').first();
                if (show) {
                    $body.stop(true, true).slideDown(200);
                    $editBtn.hide();
                    $collapseBtn.show();
                } else {
                    $body.stop(true, true).slideUp(200);
                    $collapseBtn.hide();
                    $editBtn.show();
                }
            };

            const addCard = (item, expandOnCreate = false) => {
                const blockDef = blocksConfig[item.type] || null;
                const state = {
                    id: item.id || ('b_' + Math.random().toString(36).slice(2, 8)),
                    type: item.type,
                    settings: { ...item.settings }
                };

                const hasEditableSettings = !!(blockDef && blockDef.settings && $.map(blockDef.settings, function (sDef) {
                    return (sDef.control_type !== 'group_divider' && sDef.control_type !== 'paragraph') ? sDef : null;
                }).length);

                const $card = $('<div class="wa-theme-block-card">');
                $card.data('blockState', state);

                const $headerRow = $('<div class="flexbox full-width middle space-8">');
                const $handle = $('<span class="js-sort-handle text-light-gray">')
                    .attr('title', that.locale.sort || 'Sort')
                    .append('<i class="fas fa-grip-vertical"></i>');

                const iconClass = blockDef && blockDef.icon_class ? blockDef.icon_class : 'fas fa-cube';
                const titleText = blockDef ? (blockDef.name || item.type) : `${that.locale.unknown_block || 'Unknown block'}: ${item.type}`;
                const $titleWrap = $('<div class="wide flexbox middle wrap">');
                const $title = $('<h5 class="wa-theme-block-title">')
                    .append($('<i>').addClass(iconClass + ' text-gray custom-mr-8'))
                    .append($('<span>').text(titleText));

                $titleWrap.append($title);

                const $actions = $('<div class="flexbox middle space-8">');

                if (hasEditableSettings) {
                    $actions.append(
                        $('<a class="button rounded smaller light-gray js-edit-link" href="javascript:void(0);">')
                            .append('<i class="fas fa-pencil-alt text-blue"></i> ')
                            .append($('<span class="desktop-and-tablet-only">').text(that.locale.edit || 'Edit')),
                        $('<a class="button rounded smaller light-gray js-cancel-edit-link" href="javascript:void(0);" style="display: none;">')
                            .text(that.locale.collapse || 'Collapse')
                    );
                }

                $actions.append(
                    $('<a class="button rounded smaller light-gray js-delete-link" href="javascript:void(0);">')
                        .append('<i class="fas fa-trash-alt text-red"></i> ')
                        .append($('<span class="desktop-and-tablet-only">').text(that.locale.delete || 'Delete'))
                );

                $headerRow.append($handle, $titleWrap, $actions);
                $card.append($headerRow);

                if (hasEditableSettings) {
                    const $body = $('<div class="wa-theme-block-body js-block-body">').hide();
                    if (blockDef.description) {
                        $body.append($('<div class="hint custom-mb-12">').html(blockDef.description));
                    }

                    for (const [sVar, sDef] of Object.entries(blockDef.settings)) {
                        if (sDef.control_type === 'group_divider' || sDef.control_type === 'paragraph') {
                            continue;
                        }
                        const fieldVal = sVar in state.settings
                            ? state.settings[sVar]
                            : (sDef.value || '');

                        state.settings[sVar] = fieldVal;
                    }
                    const dependentFields = [];
                    for (const [sVar, sDef] of Object.entries(blockDef.settings)) {
                        const $field = renderBlockSettingField(state.id, sVar, sDef, state.settings[sVar], themeUrl);

                        if (sDef.visible_if_var) {
                            const [varName, varValue] = sDef.visible_if_var.split('=');
                            $field.toggle(String(state.settings[varName] ?? '') === varValue);
                            dependentFields.push({ $field, varName, varValue });
                        }

                        $body.append($field);
                    }

                    $card.append($body);
                    initCardWidgets($card);

                    $body.on('input change', '.js-block-setting-input', function () {
                        const $input = $(this);
                        const sVar = $input.data('var');
                        if (!sVar) {
                            return;
                        }
                        if ($input.is(':checkbox')) {
                            state.settings[sVar] = $input.is(':checked') ? '1' : '';
                        } else if ($input.is(':radio')) {
                            if ($input.is(':checked')) {
                                state.settings[sVar] = $input.val();
                            }
                        } else {
                            state.settings[sVar] = $input.val();
                        }

                        dependentFields.forEach(({ $field, varName, varValue }) => {
                            if (varName === sVar) {
                                $field.toggle(String(state.settings[varName] ?? '') === varValue);
                            }
                        });

                        syncValue(true);
                    });

                    if (expandOnCreate) {
                        toggleCardBody($card, true);
                    }
                }

                $list.append($card);

                $card.on('click', '.js-edit-link', function () {
                    toggleCardBody($card, true);
                });
                $card.on('click', '.js-cancel-edit-link', function () {
                    toggleCardBody($card, false);
                });
                $card.on('click', '.js-delete-link', function () {
                    $card.slideUp(150, function () {
                        $card.remove();
                        syncValue(true);
                    });
                });

                return $card;
            };

            // Render initial saved blocks
            savedItems.forEach(function (item) {
                if (item && item.type) {
                    addCard(item, false);
                }
            });

            // Build "+ Add block" dropdown menu
           for (const [blockId, blockDef] of Object.entries(blocksConfig)) {
                const $li = $('<li>');
                const $a = $('<a href="javascript:void(0);" class="js-blocks-add-item">').attr('data-block-type', blockId);
                $a.append($('<i>').addClass((blockDef.icon_class || 'fas fa-cube') + ' text-gray'));
                const $labelWrap = $('<span>').text(blockDef.name || blockId);
                $a.append($labelWrap);
                $li.append($a);
                $addMenu.append($li);
            };

            if (typeof $.fn.waDropdown === 'function') {
                $addDropdown.waDropdown({
                    hover: false,
                    open: function (dd) {
                        if (!that.$bottombar.is(':visible')) return;
                        const ddRect = dd.$wrapper[0].getBoundingClientRect();
                        const bottombarRect = that.$bottombar[0].getBoundingClientRect();
                        const availableTopHeight = Math.floor(ddRect.top - ($('#wa-header').outerHeight() || 0));
                        const availableBottomHeight = Math.floor(bottombarRect.top - ddRect.bottom);
                        const bodyHeight = dd.$menu[0].scrollHeight || dd.$menu.outerHeight();
                        if (bodyHeight > availableBottomHeight && availableTopHeight > availableBottomHeight) {
                            dd.$menu.addClass('bottom');
                        }
                        const newMaxHeight = Math.max(availableTopHeight, availableBottomHeight);
                        dd.$menu[0].style.setProperty('max-height', `${newMaxHeight - 2}px`);
                    }
                });
            }

            $addMenu.on('click', '.js-blocks-add-item', function (e) {
                e.preventDefault();
                const $link = $(this);
                if ($link.hasClass('is-disabled')) {
                    return;
                }
                const blockType = $link.data('blockType');
                const blockDef = blocksConfig[blockType];
                if (!blockDef) {
                    return;
                }
                const defaultSettings = {};
                for (const [sVar, sDef] of Object.entries(blockDef.settings || {})) {
                    if (sDef.control_type !== 'group_divider' && sDef.control_type !== 'paragraph') {
                        defaultSettings[sVar] = sDef.value || '';
                    }
                };
                addCard({
                    id: 'b_' + Math.random().toString(36).slice(2, 8),
                    type: blockType,
                    settings: defaultSettings
                }, true);
                syncValue(true);
                const dd = $addDropdown.data('dropdown');
                if (dd && typeof dd.hide === 'function') {
                    dd.hide();
                }
            });

            syncControlsState();

            ensureSortable().done(function () {
                if (typeof Sortable === 'undefined' || sortableInstance) {
                    return;
                }
                sortableInstance = Sortable.create($list[0], {
                    animation: 150,
                    draggable: '.wa-theme-block-card',
                    handle: '.js-sort-handle',
                    ghostClass: 'sortable-ghost',
                    dragClass: 'sortable-drag',
                    disabled: $list.children('.wa-theme-block-card').length <= 1,
                    onEnd: function () {
                        syncValue(true);
                    }
                });
                syncControlsState();
            });
        });
    };

    WAThemeSettings.prototype.initScrollToTopButton = function() {
        var that = this,
            $button = $('#wa-design-scroll-top'),
            top_show = 300;

        // If the design theme is not used or it does not provide settings, then there’s no need to
        if (!that.$theme_navigation.length) {
            return false;
        }

        $(document).ready(function() {
            $(window).scroll(function () {
                if ($(this).scrollTop() > top_show) {
                    $button.addClass('visible');
                } else {
                    $button.removeClass('visible');
                }
            });

            $button.click(function () {
                $('body, html').animate({
                    scrollTop: 0
                }, 'fast');
            });
        });
    };

    WAThemeSettings.prototype.initOtherDataBlocks = function() {
        var that = this;

        that.$wrapper.on('click', '.js-other-label', function () {
            var $block = $(this).parents('.js-theme-other-data'),
                $content = $block.find('.js-other-content'),
                is_visible = $content.is(':visible');

            if (is_visible) {
                that.collapseOtherBlock($block);
            } else {
                that.expandOtherBlock($block);
            }
        });
    };

    WAThemeSettings.prototype.setExpandAllItems = function() {
        var that = this,
            $icon = that.$expand_collapse_all.find('.icon16'),
            $action_text = that.$expand_collapse_all.find('.js-action-text');

        that.$expand_collapse_all.removeClass(that.classes.collapse_all).addClass(that.classes.expand_all);
        if (that.$expand_collapse_all[0]) {
            that.$expand_collapse_all[0]
                .querySelector('.wa-theme-expand-icon-wrapper > .fa-caret-right')
                .classList.remove('fa-rotate-90');
        }
        $action_text.text(that.locale.expand_all);
    };

    WAThemeSettings.prototype.setCollapseAllItems = function() {
        var that = this,
            $icon16 = that.$expand_collapse_all.find('.icon16'),
            $action_text = that.$expand_collapse_all.find('.js-action-text');

        that.$anchors.show();
        that.$expand_collapse_all.removeClass(that.classes.expand_all).addClass(that.classes.collapse_all);
        that.$expand_collapse_all[0]
            .querySelector('.wa-theme-expand-icon-wrapper > .fa-caret-right')
            .classList.add('fa-rotate-90');
        $action_text.text(that.locale.collapse_all);
    };

    WAThemeSettings.prototype.expandGroup = function($divider, not_collapse_other) {
        var that = this,
            not_collapse_other = (not_collapse_other || false),
            divider_id = $divider.data('divider-id'),
            search_mode = !!($.trim(that.$search_input.val()));

        if (!search_mode && !not_collapse_other) {
            // Close groups
            that.$global_dividers.each(function () {
                that.collapseGroup($(this));
            });
        }

        if (!not_collapse_other) {
            // Close anchors
            that.setExpandAllItems();

            // Close other blocks
            that.$other_blocks.each(function () {
                that.collapseOtherBlock($(this));
            });
        }

        if (search_mode) {
            // In search mode - show a link that unfolds the entire group
            $divider.find('.js-group-all-settings').removeAttr('style');
        } else {
            // If not search mode - always show group divider name
            // In the search mode, the names are shown separately
            $divider.find('.js-divider-name').show();
        }

        $divider.find('.js-settings-group').show();

        // GLOBAL Divider name
        $divider.find('h1.js-divider-expand')
            .removeClass('js-divider-expand')
            .addClass('js-divider-collapse');

        if (!search_mode) {
            localStorage.setItem(that.theme_storage_key, divider_id);
        }

        // Update anchors
        that.$anchors.find('.js-anchor-item[data-divider-id="'+ divider_id +'"]').addClass('selected');
    };

    WAThemeSettings.prototype.collapseGroup = function($divider) {
        var that = this,
            divider_id = $divider.data('divider-id');

        $divider.find('.js-settings-group').hide();

        // GLOBAL Divider name
        $divider.find('h1.js-divider-collapse')
            .removeClass('js-divider-collapse')
            .addClass('js-divider-expand');

        // Update anchors
        that.$anchors.find('.js-anchor-item[data-divider-id="'+ divider_id +'"]').removeClass('selected');

        localStorage.removeItem(that.theme_storage_key);
    };

    WAThemeSettings.prototype.expandOtherBlock = function($other_block, not_collapse_other) {
        var that = this,
            not_collapse_other = (not_collapse_other || false),
            block_id = $other_block.data('id'),
            $label = $other_block.find('.js-other-label'),
            $icon16 = $label.find('.icon16'),
            $content = $other_block.find('.js-other-content');

        if (!not_collapse_other) {
            // Close anchors
            that.setExpandAllItems();

            // Close groups
            that.$global_dividers.each(function () {
                that.collapseGroup($(this));
            });

            // Close other blocks
            that.$other_blocks.each(function () {
                that.collapseOtherBlock($(this));
            });
        }

        const $caret = $label[0]
            .querySelector('.fa-caret-right');

        if ($caret !== null) {
            $caret.classList.add('fa-rotate-90');
        }

        $content.show();

        that.$anchors.find('.js-other-anchor-item[data-other-id="'+ block_id +'"]').addClass('selected');
    };

    WAThemeSettings.prototype.collapseOtherBlock = function($other_block) {
        var that = this,
            block_id = $other_block.data('id'),
            $label = $other_block.find('.js-other-label'),
            $icon16 = $label.find('.icon16'),
            $content = $other_block.find('.js-other-content');

        const $caret = $label[0]
            .querySelector('.fa-caret-right');

        if ($caret !== null) {
            $caret.classList.remove('fa-rotate-90');
        }

        $content.hide();

        that.$anchors.find('.js-other-anchor-item[data-other-id="'+ block_id +'"]').removeClass('selected');
    };

    WAThemeSettings.prototype.initSubmit = function () {
        var that = this,
            $iframe = that.$wrapper.find('#theme-settings-iframe');

        that.$form.on('input change', function () {
            that.$button.removeClass('green').addClass('yellow');
        });

        let $status, saving;
        $status = $('#wa-editor-status');
        saving = that.locale.saving || 'Saving ...';
        that.$form.on('submit', function () {
            that.$form.find('.js-theme-blocks-control').each(function () {
                const syncFn = $(this).data('syncBlocksValue');
                if (typeof syncFn === 'function') {
                    syncFn(false);
                }
            });
            $status.empty().append(`<i class='fas fa-spin fa-spinner'></i> ${saving}`).fadeIn("slow");
            $iframe.one('load', function () {
                var response = $.parseJSON($(this).contents().find('body').html());

                if (response.status == 'ok') {
                    $status.empty().append(`<i class="fas fa-check-circle"></i> ${saving}`).fadeOut('slow');
                    that.$button.removeClass('yellow').addClass('green');
                    that.$error.hide().empty();
                    that.$message.fadeIn('slow', function () { $(this).fadeOut('slow');});
                } else {
                    $status.show().html(`<span class="state-error">${response.errors ? response.errors : response}</span>`);
                    that.$error.html(response.errors ? response.errors : response);
                    that.$error.fadeIn("slow");
                }
            });
        });
    };

    WAThemeSettings.prototype.initDialog = function () {
        const that = this;
        let dialog_undefined, sources;

        dialog_undefined = (jQuery.waDialog === undefined);
        sources = [{
            id: "wa-dialog-js",
            type: "js",
            uri: `${that.wa_url}wa-content/js/jquery-wa/wa.js`
        }];

        if (dialog_undefined && sources) {
            sourceLoader(sources);
        }

        function sourceLoader(sources, async) {
            async = (typeof async === "boolean" ? async : true);

            const deferred = $.Deferred();

            loader(sources).then( function() {
                deferred.resolve();
            }, function(bad_sources) {
                if (console && console.error) {
                    console.error("Error loading resource", bad_sources);
                }
                deferred.reject(bad_sources);
            });

            return deferred.promise();

            function loader(sources) {
                const deferred = $.Deferred();
                let counter = sources.length;

                const bad_sources = [];

                if (async) {
                    $.each(sources, (i, source) => loadSource(source));
                } else {
                    runner();
                    function runner(i) {
                        i = (typeof i === "number" ? i : 1);
                        loadSource(sources[i - 1]).always( function() {
                            if (i < sources.length) {
                                runner(i + 1);
                            }
                        });
                    }
                }

                return deferred.promise();

                function loadSource(source) {
                    let result;

                    switch (source.type) {
                        case "css":
                            result = loadCSS(source).then(onLoad, onError);
                            break;

                        case "js":
                            result = loadJS(source).then(onLoad, onError);
                            break;

                        default:
                            const deferred = $.Deferred();
                            deferred.reject();
                            result = deferred.promise();
                            counter -= 1;
                            break;
                    }

                    return result;
                }

                function loadJS(source) {
                    const deferred = $.Deferred();
                    let promise = deferred.promise();

                    const $script = $("#" + source.id);
                    if ($script.length) {
                        promise = $script.data("promise");

                    } else {
                        const script = document.createElement("script");
                        document.getElementsByTagName("head")[0].appendChild(script);

                        const $script = $(script)
                            .attr("id", source.id)
                            .data("promise", promise);

                        $script
                            .on("load", function() {
                                deferred.resolve(source);
                            }).on("error", function() {
                            deferred.reject(source);
                        });

                        $script.attr("src", source.uri);
                    }

                    return promise;
                }

                function loadCSS(source) {
                    const deferred = $.Deferred();
                    let promise = deferred.promise();

                    const $link = $("#" + source.id);
                    if ($link.length) {
                        promise = $link.data("promise");

                    } else {
                        const $link = $("<link />", {
                            id: source.id,
                            rel: "stylesheet"
                        }).appendTo("head")
                            .data("promise", promise);

                        $link
                            .on("load", function() {
                                deferred.resolve(source);
                            }).on("error", function() {
                            deferred.reject(source);
                        });

                        $link.attr("href", source.uri);
                    }

                    return promise;
                }

                function onLoad() {
                    counter -= 1;
                    watcher();
                }

                function onError(source) {
                    bad_sources.push(source);
                    counter -= 1;
                    watcher();
                }

                function watcher() {
                    if (counter === 0) {
                        if (!bad_sources.length) {
                            deferred.resolve();
                        } else {
                            deferred.reject(bad_sources);
                        }
                    }
                }
            }
        }
    };

    return WAThemeSettings;

})(jQuery);

var waThemeSettingsImport = ( function($) {

    waThemeSettingsImport = function(options) {
        var that = this;

        // DOM
        that.$wrapper = options["$wrapper"];
        that.$form = that.$wrapper.find('form');
        that.$input_wrapper = that.$form.find('.js-input-wrapper');
        that.$input = that.$input_wrapper.find('input[name=theme_settings]');
        that.$archive_name = that.$form.find('.js-archive-name');
        that.$submit = that.$form.find('input[type=submit]');
        that.$loading = that.$form.find('i.loading');

        // VARS
        that.theme_id = options["theme_id"];
        that.dialog = options["dialog"];

        // DYNAMIC VARS

        // INIT
        that.initClass();
    };

    waThemeSettingsImport.prototype.initClass = function() {
        var that = this;

        //
        that.reInitDialog();
        //
        that.initChangeInput();
        //
        that.initSubmit();
    };

    waThemeSettingsImport.prototype.initChangeInput = function() {
        var that = this;

        that.$input.on('change', function (e) {
            var file = that.$input[0].files[0];

            if (file) {
                that.$submit.prop('disabled', false);
                that.$input_wrapper.hide();
                that.$archive_name.text(file.name);
            } else {
                that.reInitDialog();
            }
        });
    };

    waThemeSettingsImport.prototype.initSubmit = function() {
        var that = this,
            $error = that.$wrapper.find('.js-error-place'),
            href = '?module=design&action=themeImportSettings&theme='+that.theme_id;

        that.$form.on('submit', function (e) {
            e.preventDefault();
            var file = that.$input[0].files[0];

            if (!file) {
                that.reInitDialog();
                return;
            }

            var formData = new FormData();
            formData.append("theme_settings", file);

            var matches = document.cookie.match(new RegExp("(?:^|; )_csrf=([^;]*)")),
                csrf = matches ? decodeURIComponent(matches[1]) : '';
            if (csrf) {
                formData.append("_csrf", csrf);
            }

            that.$loading.show();

            $.ajax({
                url: href,
                type: 'POST',
                data: formData,
                cache: false,
                contentType: false,
                processData: false
            }).done(function(res) {
                if (res.status === "ok") {
                    location.reload();
                } else if (res.errors) {
                    $error.text(res.errors);
                    $(that.dialog).trigger('wa-resize');
                    setTimeout(function(){
                        that.reInitDialog();
                    }, 5000);
                }
            });

            that.$input.val('');
            that.$loading.hide();
        });
    };

    waThemeSettingsImport.prototype.reInitDialog = function() {
        var that = this,
            $error = that.$wrapper.find('.js-error-place');

        $error.text('');
        that.$input.val('');
        that.$submit.prop('disabled', true);
        that.$input_wrapper.show();
        that.$archive_name.text('');
    };

    return waThemeSettingsImport;

})(jQuery);
