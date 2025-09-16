## Setting up your environment
### Installing Phalcon
This app requires Phalcon to use. Follow this link to get instructions to install it: https://phalconphp.com/en/download.
**Please note** that the version to be installed must match the PHP version running on your PC.
### Downloading dependencies using Composer
If you don't have composer installed on your PC, follow this link to get that done: https://getcomposer.org/download/
### Setting up Virtual Host
Type this code in your vhost file. (if you are using windows, type it in **httpd-vhosts.conf**)
This code is for windows, if your OS is different, please use the config that works for it.
<pre><code>
<VirtualHost *:80><br/>
    ServerAdmin sellerhq@konga.com<br/>
    DocumentRoot "C:/wamp/www/shqadmin"<br/>
    ServerName local.shqadmin.konga.com <br/>
    SetEnv APPLICATION_ENV "local" <br/>
&lt;/VirtualHost>
</code></pre>
Also place this line in your hosts file. (if you are using windows, it is in **C:\Windows\System32\drivers\etc**)
<pre><code>
127.0.0.1	local.shqadmin.konga.com
</code></pre>

### For MAC users, please follow the tutorial here.
<code>
Run this : <br/>
$ brew install autoconf <br/>
https://www.extreme-creations.co.uk/blog/how-to-install-phalcon-php-framework-with-mamp-on-osx/ </code>

### Angular configuration
To get started with this project also ensure you have installed node, grunt, grunt-cli, bower
move to the public directory
<code>
$ cd public/
</code>
Then run,
<code>
$ npm install <br/>
$ npm install -g grunt --save-dev <br/>
$ npm install -g grunt-cli --save-dev <br/>
$ npm install -g bower --save-dev <br/>
$ bower install --save-dev <br/>
</code>