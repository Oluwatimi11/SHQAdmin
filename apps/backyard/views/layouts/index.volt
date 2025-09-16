{% if auth_status == true %}
<div id="page_holder" class="page animsition">
    <!-- Only the child layout should have this sidebar! -->
            {{ content() }}
            <ng-view>
            </ng-view>
</div>

{% else %}

{{ content() }}

{% endif %}

