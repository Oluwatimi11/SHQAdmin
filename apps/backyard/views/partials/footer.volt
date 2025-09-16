
<footer class="site-footer">
    <div class="site-footer-legal">© 2016 <a href="#">SHQ Admin</a></div>
    <div class="site-footer-right">
       Konga Online Shopping
    </div>
</footer>
<!-- Core  -->
<script type="text/javascript">

var WidgetWIN = function() {
    this.getHeight = function() {
        return getDocHeight();
    }

    this.resizeFrame = function(_element) {
        setIframeHeight(_element);
    }

    function getDocHeight() {
        var D = document;
        return Math.max(
            D.body.scrollHeight, D.documentElement.scrollHeight,
            D.body.offsetHeight, D.documentElement.offsetHeight,
            D.body.clientHeight, D.documentElement.clientHeight
        );
    }

    function setIframeHeight(id) {
        var ifrm = document.getElementById(id);

        ifrm.style.visibility = 'hidden';
        ifrm.style.height = "10px"; // reset to minimal height ...
        // IE opt. for bing/msn needs a bit added or scrollbar appears
        ifrm.style.height = getDocHeight() + 4 + "px";
        ifrm.style.visibility = 'visible';
    }
};
//var xWin = new WidgetWIN();
</script>
<script src="/ui/global/vendor/jquery/jquery.js"></script>
<script src="/ui/global/vendor/bootstrap/bootstrap.js"></script>
<script src="/ui/global/vendor/animsition/animsition.js"></script>
<script src="/ui/global/vendor/asscroll/jquery-asScroll.js"></script>
<script src="/ui/global/vendor/mousewheel/jquery.mousewheel.js"></script>
<script src="/ui/global/vendor/asscrollable/jquery.asScrollable.all.js"></script>
<script src="/ui/global/vendor/ashoverscroll/jquery-asHoverScroll.js"></script>
<!-- Plugins -->
<script src="/ui/global/vendor/jquery-mmenu/jquery.mmenu.min.all.js"></script>
<script src="/ui/global/vendor/switchery/switchery.min.js"></script>
<script src="/ui/global/vendor/intro-js/intro.js"></script>
<script src="/ui/global/vendor/icheck/icheck.min.js"></script>
<script src="/ui/global/vendor/screenfull/screenfull.js"></script>
<script src="/ui/global/vendor/slidepanel/jquery-slidePanel.js"></script>
<script src="/ui/global/vendor/skycons/skycons.js"></script>
<script src="/ui/global/vendor/aspieprogress/jquery-asPieProgress.min.js"></script>
<script src="/ui/global/vendor/jvectormap/jquery.jvectormap.min.js"></script>
<script src="/ui/global/vendor/jvectormap/maps/jquery-jvectormap-au-mill-en.js"></script>
<script src="/ui/global/vendor/matchheight/jquery.matchHeight-min.js"></script>
<script src="/ui/global/vendor/gauge-js/gauge.min.js"></script>



<script src="/ui/global/vendor/jquery-labelauty/jquery-labelauty.js"></script>
<script src="/ui/global/vendor/bootstrap-datepicker/bootstrap-datepicker.js"></script>
<script src="/ui/global/vendor/jt-timepicker/jquery.timepicker.min.js"></script>
<script src="/ui/global/vendor/datepair-js/datepair.min.js"></script>
<script src="/ui/global/vendor/datepair-js/jquery.datepair.min.js"></script>
<script src="/ui/global/vendor/jquery-strength/jquery-strength.min.js"></script>
<script src="/ui/global/vendor/multi-select/jquery.multi-select.js"></script>
<script src="/ui/global/vendor/typeahead-js/bloodhound.min.js"></script>
<script src="/ui/global/vendor/typeahead-js/typeahead.jquery.min.js"></script>
<script src="/ui/global/vendor/jquery-placeholder/jquery.placeholder.js"></script>

<!-- Scripts -->
<script src="/ui/global/js/core.js"></script>
<script src="/ui/mmenu/assets/js/site.js"></script>
<script src="/ui/mmenu/assets/js/sections/menu.js"></script>
<script src="/ui/mmenu/assets/js/sections/menubar.js"></script>
<script src="/ui/mmenu/assets/js/sections/gridmenu.js"></script>
<script src="/ui/mmenu/assets/js/sections/sidebar.js"></script>
<script src="/ui/global/js/configs/config-colors.js"></script>
<script src="/ui/mmenu/assets/js/configs/config-tour.js"></script>
<script src="/ui/global/js/components/asscrollable.js"></script>
<script src="/ui/global/js/components/animsition.js"></script>
<script src="/ui/global/js/components/slidepanel.js"></script>
<script src="/ui/global/js/components/switchery.js"></script>
<script src="/ui/global/js/components/matchheight.js"></script>
<script src="/ui/global/js/components/jvectormap.js"></script>
<script src="/ui/global/js/components/switchery.js"></script>
<script src="/ui/global/js/components/gauge-js.js"></script>
<script src="/ui/global/js/components/bootstrap-datepicker.min.js"></script>
<script src="/ui/mmenu/assets/examples/js/charts/gauges.js"></script>


  <script type="text/javascript" src="/bower_components/moment/min/moment.min.js"></script>
  <script type="text/javascript" src="/bower_components/eonasdan-bootstrap-datetimepicker/build/js/bootstrap-datetimepicker.min.js"></script>

<script src="/js/libs/builds/libs.min.js"></script>
<script src="/js/angular.shq.min.js"></script>
<script src="/js/app.min.js"></script>

</body>
</html>