( function($) { "use strict";

    var plugin_name = "autocomplete",
        loading = null,
        dependency = null,
        stylesheet = null,
        script = document.currentScript || document.querySelector('script[src*="wa-content/js/jquery-wa/wa.js"], script[src*="wa-apps/ui/js/autocomplete.js"]'),
        script_url = script && script.src.match(/^(.*\/)(?:wa-content\/js\/jquery-wa\/wa|wa-apps\/ui\/js\/autocomplete)\.js(?:[?#].*)?$/),
        base_url = script_url ? script_url[1] : (window.wa_url || "/");

    $.fn.waAutocomplete = function(plugin_options) {
        var return_instance = ( typeof plugin_options === "string" && plugin_options === plugin_name),
            $items = this,
            result = this;

        plugin_options = ( typeof plugin_options === "object" ? plugin_options : {});

        if (return_instance) { result = getInstance(); } else { init(); }

        return result;

        function init() {
            $items.each( function(index, item) {
                var $wrapper = $(item);

                if (!$wrapper.data(plugin_name) && !$wrapper.data("wa-autocomplete-loading")) {
                    $wrapper.data("wa-autocomplete-loading", true);
                    load().done(function() {
                        // Каждое поле инициализируется асинхронно, независимо от остальных.
                        setTimeout(function() {
                            try {
                                var instance = $wrapper.autocomplete(plugin_options).autocomplete("instance");
                                $wrapper.data(plugin_name, instance);
                            } finally {
                                $wrapper.removeData("wa-autocomplete-loading");
                            }
                        }, 0);
                    }).fail(function() {
                        $wrapper.removeData("wa-autocomplete-loading");
                    });
                }
            });
        }

        function getInstance() {
            return $items.first().data(plugin_name);
        }

        /**
         * @return Promise
         * */
        function load() {
            if (!loading) {
                if (!stylesheet) {
                    var deferred = $.Deferred(),
                        $link = $('<link rel="stylesheet">')
                            .on("load", function() { deferred.resolve(); })
                            .on("error", function() {
                                $link.remove();
                                stylesheet = null;
                                deferred.reject();
                            });
                    stylesheet = deferred.promise();
                    $link.attr("href", base_url + "wa-content/css/jquery-ui/1.12.1/jquery-ui.min.css").appendTo("head");
                }

                if (!dependency) {
                    dependency = ($.ui && $.ui.autocomplete && $.ui.autocomplete.version === "1.12.1")
                        ? $.Deferred().resolve().promise()
                        : $.ajax({
                            url: base_url + "wa-content/js/jquery-ui/1.12.1/jquery-ui.min.js",
                            dataType: "script",
                            cache: true
                        });
                }
                var script_loading = dependency;
                script_loading.fail(function() { dependency = null; });

                // Все поля ожидают общую загрузку; после ошибки разрешена новая попытка.
                var promise = $.when(script_loading, stylesheet);
                loading = promise;
                promise.fail(function() { loading = null; });
                return promise;
            }
            return loading;
        }
    };

})(jQuery);