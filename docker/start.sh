#!/bin/bash

# Call "preparation" steps - sorts out our env vars for docker linking.
./docker/prep.sh

# prepare log output
mkdir -p /var/www/protected/runtime/logs
touch /var/log/nginx/access.log \
      /var/log/nginx/error.log \
      /var/www/protected/runtime/logs/web.log \
      /var/www/protected/runtime/logs/console.log

# adjust folder permissions for docker volume usage
find /var/www/protected/runtime -type d -print0 | xargs -0 chmod 777
find /var/www/protected/runtime -type f -print0 | xargs -0 chmod 666

# Now start our various services...
# Start php-fpm
service php7.0-fpm stop
service php7.0-fpm start

cd /var/www/public
./install.sh && ./run.sh

# Start nginx in foreground. This will keep the docker image open.
nginx -g 'daemon off;'
