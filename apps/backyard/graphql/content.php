<?php

return $endpoints = [

    'create_block' => [
        "query" => 'mutation {
                          createBlock(system_id: "[[system_id]]", title: "[[title]]", description: "[[description]]") {
                            id,
                            system_id,
                            title,
                            identifier,
                            description,
                            status,
                            updated_by,
                            created_at,
                            updated_at
                          }
                     }',

        "params" => ['system_id', 'title', 'description']
    ],

    'get_blocks' => [
        "query" => '{
                          getBlocks(system_id: "[[system_id]]") {
                            paginate {offset, limit, total}
                            data {id, title, identifier, system_id, description, updated_by, status, created_at, updated_at}
                          }
                     }',
        "params" => ['system_id']
    ],

    'get_block' => [
        "query" => '{
                          getBlock(system_id: "[[system_id]]", block_id: [[block_id]]) {
                            id
                            title
                            identifier
                            description
                            updated_by
                            status
                            created_at
                            updated_at
                          }
                     }',

        "params" => ['system_id', 'block_id']
    ],

    'get_section' => [
        "query" => 'query{
                           getSection(block_id: [[block_id]], section_id: [[section_id]]) {
                                    id
                                    block_id
                                    title
                                    section_type
                                    content_type
                                    content
                                    position
                                    updated_by
                                    status
                                    created_at
                                    updated_at
                                }
                            }',

        "params" => ['block_id', 'section_id']
    ],

    'get_content' => [
        "query" => '{
                          getContent(section_id: [[section_id]], content_id: [[content_id]]) {
                            id
                            section_id
                            title
                            layout_type
                            content_type
                            content
                            position
                            updated_by
                            status
                            created_at
                            updated_at
                          }
                     }',

        "params" => ['section_id', 'content_id']
    ],

    'get_contents' => [
        "query" => '{
                          getContents(section_id: [[section_id]]) {
                            data {
                                id,
                                section_id,
                                title,
                                layout_type,
                                content_type,
                                content,
                                position,
                                updated_by,
                                status,
                                created_at,
                                updated_at
                            }
                          }
                     }',

        "params" => ['section_id']
    ],

    'create_section' => [
            "query" => 'mutation {
                                createSection(
                                    block_id: [[block_id]],
                                    title: "[[title]]",
                                    section_type: "[[section_type]]",
                                    content_type: "[[content_type]]",
                                    content: "[[content]]",
                                    position: [[position]]
                                ) {
                                    id
                                    block_id
                                    title
                                    section_type
                                    content_type
                                    content
                                    position
                                    updated_by
                                    status
                                    created_at
                                    updated_at
                                }
                            }',

            "params" => ['block_id', 'title', 'section_type', 'content_type', 'content', 'position']
        ],

    'create_content' => [
            "query" => 'mutation {
                              createContent(
                              section_id: [[section_id]], 
                              title: "[[title]]", 
                              layout_type: "[[layout_type]]", 
                              content_type: "[[content_type]]",
                              content: "[[content]]",
                              position: [[position]]
                         ) {
                              id
                              section_id
                              title
                              layout_type
                              content_type
                              content
                              position
                              updated_by
                              status
                              created_at
                              updated_at
                             }
                         }',

            "params" => ['section_id', 'title', 'layout_type', 'content_type', 'content', 'position']
        ],

    'update_block' => [
        "query" => 'mutation {
                          updateBlock(system_id: "[[system_id]]", block_id: [[block_id]], title: "[[title]]", description: "[[description]]", status: "[[status]]") {
                            id
                            system_id
                            title
                            identifier
                            description
                            status
                            updated_by
                            created_at
                            updated_at
                          }
                     }',

        "params" => ['system_id', 'block_id', 'title', 'description', 'status']

],

    'update_content' => [
        "query" => 'mutation {
                              createContent(
                              section_id: [[section_id]], 
                              id: [[content_id]],
                              title: "[[title]]", 
                              layout_type: "[[layout_type]]", 
                              content_type: "[[content_type]]",
                              content: "[[content]]",
                              position: [[position]],
                              status: "[[status]]"
                         ) {
                              id
                              section_id
                              title
                              layout_type
                              content_type
                              content
                              position
                              updated_by
                              status
                              created_at
                              updated_at
                             }
                         }',
        "params" => ['section_id', 'content_id', 'title', 'layout_type', 'content_type', 'content', 'position', 'status']
    ],

    'get_sections' => [
        "query" => 'query {
                                getSections(block_id: [[block_id]]) {
                                    data {
                                        id,
                                        block_id,
                                        title,
                                        section_type,
                                        content_type,
                                        content,
                                        position,
                                        updated_by,
                                        status,
                                        created_at,
                                        updated_at
                                    }
                                }
                            }',

        "params" => ['block_id']
    ],

    'update_section' => [
        "query" => 'mutation {
                                updateSection(
                                    block_id: [[block_id]],
                                    section_id: [[section_id]],
                                    title: "[[title]]",
                                    section_type: "[[section_type]]",
                                    content_type: "[[content_type]]",
                                    content: "[[content]]",
                                    position: [[position]],
                                    status: "[[status]]"
                                ) {
                                    id
                                    block_id
                                    title
                                    section_type
                                    content_type
                                    content
                                    position
                                    updated_by
                                    status
                                    created_at
                                    updated_at
                                }
                             }',

        "params" => ['block_id', 'section_id', 'title', 'section_type', 'content_type', 'content', 'position', 'status']
    ]
];