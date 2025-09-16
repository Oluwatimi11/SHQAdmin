<?php

return $endpoints = [
    'authenticate' => [
        "query" => 'mutation {
                          login(code:"[[code]]") {
                            token
                          }
                     }',

        "params" => ['code']
    ],

    'logout' => [
        "query" => 'mutation {
                          logout(token: "[[token]]") {
                            ok
                          }
                     }',

        "params" => ['token']
    ]
];