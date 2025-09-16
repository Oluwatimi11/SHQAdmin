{% if (!auth_status) %}
    {{ partial("partials/no_auth_header") }}
    {{ content() }}
    {{ partial("partials/no_auth_footer") }}
{% else %}

    {{ partial("partials/header") }}
    {{ content() }}
    {{ partial("partials/footer") }}

{% endif %}