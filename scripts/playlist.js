/*
 * This file is part of Molly Maclachlan's website
 * Copyright (C) 2021-2025 Molly Maclachlan
 * Authors: Molly Maclachlan, et al.
 *
 * This program is free software: you can redistribute it and/or modify it
 * under the terms of the GNU Affero General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or (at
 * your option) any later version.
 * This program is distributed in the hope that it will be useful, but
 * WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHATABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the GNU Affero
 * General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * along with this program.  If not, see <http://www.gnu.org/licenses/>.
 */

var parser = new DOMParser();
var featured_feed = "https://www.youtube.com/feeds/videos.xml?playlist_id=PLmRlC0hQVeKvU4etkuTDF1_5Mq5C5WwXo";

/**
 * Loads the container HTML structure for a youtube video and inserts the
 * data for the video.
 * 
 * @param {*} video_data The video data
 */
async function build_video(video_data) {
    return fetch(`${prefix}../scripts/structures/ytvideo.html`)
    .then(response => response.text())
    .then(text => insert_video_data(
        parser.parseFromString(text, "text/html"),
        video_data
    ))
}

/**
 * Fetches a resource using a CORS proxy to handle Access-Control-Allow-Origin
 * related errors.
 * 
 * @param {*} url The URL of the resource
 */
async function get_cors_resource(url) {
    try {
        return (await fetch("https://cors.io/?url=" + url)).json();
    } catch (error) {
        console.error('Error fetching resource:', error);
    }
}

/**
 * Inserts given YouTube video data into a given playlist entry HTML structure.
 * 
 * @param {*} structure The HTML structure
 * @param {*} video_data The video data
 * @returns 
 */
function insert_video_data(structure, video_data) {
    structure.getElementsByName("video-container")[0].id = video_data["id"];
    structure.getElementsByName("video-title")[0].innerHTML = video_data["title"];
    structure.getElementsByName("video-link")[0].setAttribute("href", video_data["link"]);
    structure.getElementsByName("video-thumbnail")[0].setAttribute("src", video_data["thumbnail"]);
    structure.getElementsByName("video-title")[0].innerHTML = video_data["title"]

    let statistics = structure.getElementsByName("video-statistics")[0].children;
    statistics[0].innerHTML = video_data["published"];
    statistics[1].innerHTML = video_data["views"] + "&nbsp;views";
    statistics[2].innerHTML = video_data["likes"] + "&nbsp;likes";

    return structure.getElementsByTagName("body")[0].innerHTML;
}

/**
 * Parses a given XML feed of a YouTube playlist, extracting desired video data into a JSON
 * object. The data extracted are as follows:
 * 
 * - id: the video's id
 * - title: the video's title
 * - link: the url of the video's watch page
 * - thumbnail: the url of the video's thumbnail
 * - published: the date the video was published, as DD Month YYYY
 * - views: the number of views the video has
 * - likes: the number of likes the video has
 * 
 * @param {*} data The XML feed for the playlist
 */
function parse_video_data(data) {
    let video_data = {};
    let nodes = data.getElementsByTagName("entry");

    for (let i = 0; i < nodes.length; i++) {
        let node = nodes[i];
        if (node.getElementsByTagName("yt:videoId") != null) {
            let date = new Date(node.getElementsByTagName("published")[0].innerHTML)
                .toLocaleDateString(
                    'en-GB', {
                        day: 'numeric', month: 'long', year: 'numeric'
                    }
                );
            
            // Use the existing length as the ID for new entries to mimic an ordered dictionary,
            // ensuring the order of the playlist can be preserved
            video_data[i] = {
                "id": node.getElementsByTagName("yt:videoId")[0].innerHTML,
                "title": node.getElementsByTagName("title")[0].innerHTML,
                "link": node.getElementsByTagName("link")[0].getAttribute('href'),
                "thumbnail": node.getElementsByTagName("media:thumbnail")[0].getAttribute("url"),
                "published": date,
                "views": Number(node.getElementsByTagName("media:statistics")[0]
                    .getAttribute('views')).toLocaleString("en-GB"),
                "likes": Number(node.getElementsByTagName("media:starRating")[0]
                    .getAttribute('count')).toLocaleString("en-GB")
            }
        }
    }

    return video_data;
}

/**
 * Constructs a playlist using XML data from a given feed.
 * 
 * Builds the HTML for the playlist inside a single string which is then inserted all at once to
 * ensure video order is preserved.
 * 
 * @param {*} feed_url The URL of the XML feed 
 * @param {*} playlist_name The name of the playlist container in the HTML document
 */
function build_playlist(feed_url, playlist_name) {
    let playlist_element = document.getElementsByName(playlist_name)[0];
    try {
        get_cors_resource(feed_url).then(async function(data) {
            let xml_data = parser.parseFromString(data.body, 'application/xml');
            if (xml_data.firstChild.tagName == "parsererror") {
                playlist_element.getElementsByClassName("loading-playlist")[0].innerHTML = "Failed to load playlist.";
                return;
            }
            let video_data = parse_video_data(xml_data);

            // Even using await, inserting HTML elements one-by-one causes them to load in a random
            // order regardless of the order of the method calls.
            // 
            // Get around this and preserve playlist order by building all videos in the same string,
            // then convert them all to HTML and insert the entire playlist at once.
            let playlist_string = "";
            for (let i = 0; i < Object.keys(video_data).length; i++) {
                playlist_string += await build_video(video_data[i]);
            }

            playlist_element.insertAdjacentHTML(
                "beforeend",
                playlist_string.replace(/^\s*\n/gm, "")
            );
            if (playlist_element.children.length > 0) {
                document.getElementById(playlist_name).children[0].innerHTML = "Featured Videos";
            }
        });
    } catch (error) {
        playlist_element.getElementsByClassName("loading-playlist")[0].innerHTML = "Failed to load playlist.";
    }
}

build_playlist(featured_feed, "featured-playlist");
