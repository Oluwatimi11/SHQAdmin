<?php

/**
 * Register application modules
 */
$application->registerModules(array(
    'backyard' => array(
        'className' => 'Backyard\Module',
        'path' => __DIR__ . '/../apps/backyard/Module.php'
    )
));
