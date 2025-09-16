<div class="page animsition" data-animsition-in="fade-in" data-animsition-out="fade-out">
    <div class="page-content">
        <div class="page-brand-info">
            <div class="brand">
                <div class="hidden-sm ">
                    <img class="brand-img" src="../ui/images/shqAdmin_logo.png" alt="..." style=" width: 100%; max-width: 800px;">
                </div>
            </div>
        </div>
        <div class="page-login-main">
            <div class=" hidden-lg hidden-md ">
                <img class="brand-img" src="../ui/images/shqAdmin-logo-dark.png" alt="..." style=" width: 100%; max-width: 800px;">
            </div>
            <br><h3>Sign In</h3>
            <br>
            <p>Please use your konga email to login
                Please click the<br> button below to log in.
                Use your Konga email ID.</p>
            <br>
            <div class='text-danger'>{% if error_message is defined %}{{error_message}}{% endif %}</div><br/>

            <a href="{{ auth_url }}" class="btn  btn-primary btn-block" style="line-height: 40px;"><i class="icon bd-google-plus " style="margin: 0; font-size: 20px; margin-right:10px; line-height: 5px;"></i> Sign in With Google</a>
            <br>
            <p><br>No account? Contact Admin</p>
            <footer class="page-copyright">
                <p>SellerHQ  by Konga</p>
                <p>© 2016. All RIGHT RESERVED.</p>
            </footer>
        </div>
    </div>
</div>
