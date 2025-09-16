# Use the predefined node base image for this module.
FROM ubuntu:16.04

# ------
# The following section is required to build up our node, npm, grunt, bower, nginx,
# php, phalcon and composer infrastructure
# ------

ENV DEBIAN_FRONTEND noninteractive

RUN apt-get update -y && \
    apt-get install --no-install-recommends -y \
    tzdata \
    python \
    build-essential \
    ca-certificates \
    curl \
    php7.0-cli \
    php7.0-json \
    php7.0-fpm \
    php7.0-intl \
    php7.0-curl \
    php7.0-mysql \
    php7.0-gd \
    php7.0-bcmath \
    php7.0-mbstring \
    php7.0-mcrypt \
    php7.0-zip \
    php-redis \
    php-pear \
    php-xdebug \
    php7.0-dev \
    libpcre3-dev \
    nginx
RUN curl -sL https://deb.nodesource.com/setup_6.x | bash -
RUN apt-get -y install nodejs
RUN curl -s "https://packagecloud.io/install/repositories/phalcon/stable/script.deb.sh" | bash && \
    apt-get install php7.0-phalcon

RUN echo "Europe/Paris" > /etc/timezone; dpkg-reconfigure tzdata

# Composer
RUN curl -sS https://getcomposer.org/installer | php
RUN mv composer.phar /usr/local/bin/composer

# Allow shell for www-data (to make composer commands)
RUN sed -i -e 's/\/var\/www:\/usr\/sbin\/nologin/\/var\/www:\/bin\/bash/' /etc/passwd

# UMASK par defaut
RUN sed -i -e 's/^UMASK *[0-9]*.*/UMASK    002/' /etc/login.defs

# CONF PHP-FPM
RUN sed -i "s/^listen\s*=.*$/listen = 127.0.0.1:9000/" /etc/php/7.0/fpm/pool.d/www.conf

RUN sed -i "s/display_errors = .*/display_errors = stderr/" /etc/php/7.0/fpm/php.ini && \
    sed -i "s/memory_limit = .*/memory_limit = 2048M/" /etc/php/7.0/fpm/php.ini && \
    sed -i "s/;date.timezone.*/date.timezone = Europe\/Paris/" /etc/php/7.0/fpm/php.ini && \
    sed -i "s/max_execution_time = .*/max_execution_time = 300/" /etc/php/7.0/fpm/php.ini && \
    sed -i "s/max_input_time = .*/max_input_time = 300/" /etc/php/7.0/fpm/php.ini && \
    sed -i "s/post_max_size = .*/post_max_size = 32M/" /etc/php/7.0/fpm/php.ini && \
    sed -i "s/upload_max_filesize = .*/upload_max_filesize = 32M/" /etc/php/7.0/fpm/php.ini

# CONF PHP-CLI
RUN sed -i "s/;date.timezone.*/date.timezone = Europe\/Paris/" /etc/php/7.0/cli/php.ini

# CONF Nginx
ADD docker/vhosts.conf /etc/nginx/sites-enabled/default

# ------ From here on we do specifics for our code. The above commands were just to build up our container. ------

# Install git
RUN apt-get install -y git vim && apt-get clean && rm -rf /var/lib/apt/lists/* /tmp/* /var/tmp/*

# create the log directory
RUN mkdir -p /var/log/applications/shq_admin && mkdir -p /var/www/apps/backyard/cache

# And give ownership to the protected folder.
RUN chown -R www-data:www-data /var/log/applications/shq_admin && chown -R www-data:www-data /var/www

# This particular image works in the /var/www folder (which is where nginx points to)
# Code is copied from the host machine to this folder in the container as a last step.
WORKDIR /var/www
COPY composer.json /var/www/composer.json
COPY public/package.json /var/www/public/package.json
COPY public/bower.json /var/www/public/bower.json
COPY public/Gruntfile.js /var/www/public/Gruntfile.js

# Composer Install PHP libraries
RUN composer install && mv /var/www/vendor /vendor

# Now perform npm install and then Bower/Grunt as needed.
RUN nodejsPath=$(which nodejs) && ln -fs $nodejsPath /usr/local/bin/node
RUN cd /var/www/public && npm install
RUN cd /var/www/public && yes | node node_modules/bower/bin/bower --allow-root --force install

# Finally, run grunt. This uses our code and creates our final web-page and or minified files...
RUN cd /var/www/public && node node_modules/grunt-cli/bin/grunt prod

# NOW we copy the code.
COPY . /var/www

# TODO - once the compiled sources for angular (and others) are not part of the code anymore, ADD THE STEPS!
# TODO - GRUNT calls are missing (because compiled code is checked in....
# TODO - Copy compiled sources to another location and create symlink to it. Ensure bin files also use symlinks.

# Ensure all the various scripts are executable
RUN chmod 700 /var/www/docker/*.sh

# Expose port
EXPOSE 80
EXPOSE 443

# Map a volume for the log files and add a volume to override the code
VOLUME ["/var/www", "/var/log/applications/shq_admin"]


# Finally, after all of this, ensure our image automatically seeks out and populates env vars and linked vars
# and starts up relevant nginx and php processes. We have a single script that does this for us, contained in our
# source code copied across earlier.
CMD ["bash", "/var/www/docker/start.sh"]
