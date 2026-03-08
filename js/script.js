function checkIframeLoaded(element) {
    var iframe = document.querySelector(element);
    var iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
    if (iframeDoc.readyState == 'complete') {
        iframe.contentWindow.onload = function() {
            if (element === ".lhws-contact-iframe") {
                document.querySelector(".lhws-contact-iframe").style.display = "block";
                document.querySelector(".lhws-loading").style.display = "none"
            }
            if (element === ".lhws-comment-iframe") {
                document.querySelector(".lhws-loading").style.display = "none";
                document.querySelector(".lhws-add-comment-wrap").style.display = "block";
                document.querySelector(".lhws-add-comment").style.display = "block";
                document.querySelector(".lhws-hide-comment-wrap").style.display = "none";
                document.querySelector(".lhws-hide-comment").style.display = "none";
                document.querySelector(".lhws-comment-iframe").style.display = "none";
                document.querySelector(".lhws-comments-wrap").style.display = "block"
            }
        };
        return
    }
    window.setTimeout(checkIframeLoaded, 100)
}

function togglePickerOff() {
    let optionlist = document.querySelector(".lhws-house-optionlist");
    if (optionlist !== null) {
        optionlist.style.display = "none"
    }
}

function back2homepage() {
    location.href = "index.html"
}

function titleCase(str) {
    let sentence = str.trim().toLowerCase().split(" ");
    for (var i = 0; i < sentence.length; i++) {
        sentence[i] = sentence[i][0].toUpperCase() + sentence[i].slice(1)
    }
    return sentence.join(" ")
}

function loadingDots() {
    let loadingHTML = "";
    loadingHTML += "<div class='lhws-loading'>";
    loadingHTML += "L O A D I N G";
    loadingHTML += "<span></span>";
    loadingHTML += "<span></span>";
    loadingHTML += "<span></span>";
    loadingHTML += "<span></span>";
    loadingHTML += "<span></span>";
    loadingHTML += "<span></span>";
    loadingHTML += "<span></span>";
    loadingHTML += "</div>";
    return loadingHTML
}

function waitFor(selector) {
    return new Promise((resolve) => {
        if (document.querySelector(selector)) {
            return resolve(document.querySelector(selector))
        }
        const observer = new MutationObserver((mutations) => {
            if (document.querySelector(selector)) {
                resolve(document.querySelector(selector));
                observer.disconnect()
            }
        });
        observer.observe(document.body, {
            childList: true,
            subtree: true
        })
    })
}

function showCommentPage(house) {
    let commentsHTML = "";
    commentsHTML += "<div class='lhws-comment-iframe-wrap'>";
    commentsHTML += "<p style='padding:20px;color:#666;'>Comments are not available in offline mode.</p>";
    commentsHTML += "</div>";
    return commentsHTML
}

function showContactPage() {
    let headerHTML = assemblePageHeader("THE LAGO HEIGHTS WEB SITE", "search", "Contact");
    togglePickerOff();
    let lhwsoverlay = document.getElementById("lhws-overlay");
    lhwsoverlay.style.display = "block";
    let overlayHTML = "";
    overlayHTML += headerHTML;
    overlayHTML += "<div class='lhws-overlay-content-body'>";
    overlayHTML += "<p>Contact information is not available in the local version of this site.</p>";
    overlayHTML += "<p>Visit the original site for contact details.</p>";
    overlayHTML += "</div>";
    lhwsoverlay.innerHTML = overlayHTML;
    showOverlayPage()
}

function hilitesearchterm(searchfor, searchin) {
    let regex = new RegExp(searchfor, "gi");
    let resultArr = searchin.match(regex);
    if (resultArr) {
        let start = 0;
        let index = 0;
        let indexArr = [];
        resultArr.forEach(function(result) {
            index = searchin.slice(start).toLowerCase().indexOf(searchfor.toLowerCase());
            indexArr.push(start + index);
            start = index + searchfor.length
        });
        let hilitedStr = searchin;
        let slice1 = "";
        let slice2 = "";
        let slice3 = "";
        let prefix = "<span class='lhws-search-by-name-hilite'>";
        let suffix = "</span>";
        let offset = 0;
        indexArr.forEach(function(index) {
            slice1 = hilitedStr.substr(0, index + offset);
            slice2 = hilitedStr.substr(index + offset, searchfor.length);
            slice3 = hilitedStr.slice(index + offset + searchfor.length);
            hilitedStr = slice1 + prefix + slice2 + suffix + slice3;
            offset = prefix.length + suffix.length
        });
        return hilitedStr
    } else {
        return searchin
    }
}

function showSearchByName() {
    function readFamiliesFromScratchpad() {
        let scratchpadFamilies = document.querySelector(".lhws-scratchpad-families");
        let familiesStr = scratchpadFamilies.innerHTML;
        familiesStr = familiesStr.slice(3, -3);
        familiesStr = JSON.stringify(familiesStr);
        return familiesStr
    }
    let headerHTML = assemblePageHeader("THE LAGO HEIGHTS WEB SITE", "searchnam", "Search By Name");
    togglePickerOff();
    document.querySelector(".lhws-overlay").style.display = "none";
    document.querySelector(".lhws-search-overlay").style.display = "block";
    tableHTML = "";
    tableHTML += "<div class='lhws-search-table-wrapper'>";
    tableHTML += "<div class='lhws-search-TableRow'>";
    tableHTML += "<div class='lhws-search-TableCell lhws-search-display-top'> </div>";
    tableHTML += "<div class='lhws-search-TableCell lhws-search-display-middle lhws-search-by-name-filter'>";
    tableHTML += "<div class='lhws-search-by-name-filter-spacer'>";
    tableHTML += "<input type='text' class='lhws-search-by-name-searchTerm' placeholder='...start typing the name you are looking for...'>";
    tableHTML += "</div>";
    tableHTML += "</div>";
    tableHTML += "<div class='lhws-search-TableCell lhws-search-display-middle'> </div>";
    tableHTML += "<div class='lhws-search-TableCell lhws-search-by-name-result lhws-search-display-middle'></div>";
    tableHTML += "<div class='lhws-search-TableCell lhws-search-display-bottom'> </div>";
    tableHTML += "</div>";
    tableHTML += "</div>";
    let lhwsoverlay = document.getElementById("lhws-search-overlay");
    lhwsoverlay.innerHTML = headerHTML + tableHTML;
    let result = document.querySelector(".lhws-search-by-name-result");
    let resultHTML = "";
    let familyseparator = "|";
    let fieldseparator = "^";
    let searchterm = "";
    let smallestsearchterm = 3;
    let fieldArr = [];
    let searchabletext = "";
    let found = false;
    let house = "";
    let name = "";
    let parents = "";
    let children = "";
    let families = readFamiliesFromScratchpad();
    let familyArr = families.split(familyseparator);
    let searchBar = document.querySelector(".lhws-search-by-name-searchTerm");
    searchBar.addEventListener("keyup", function(e) {
        searchterm = e.target.value.toLowerCase();
        resultHTML = "";
        result.innerHTML = "*****" + resultHTML;
        if (searchterm.length >= smallestsearchterm) {
            familyArr.forEach(function(family) {
                fieldArr = family.split(fieldseparator);
                house = fieldArr[0];
                name = fieldArr[1];
                parents = fieldArr[2];
                children = fieldArr[3];
                searchabletext = name + " " + parents + " " + children;
                if (!name) {
                    name = "Unknown"
                }
                if (!parents) {
                    parents = "Unknown"
                }
                if (!children) {
                    children = "Unknown"
                }
                found = searchabletext.toLowerCase().match(searchterm);
                if (found) {
                    resultHTML += "<div class='lhws-search-by-name-click' onclick=\"openNav('searchnamhouse" + house + "')\">" + "<span class='lhws-search-by-name-house'>" + house + "<span class='lhws-search-by-name-house-click'>" + "<img class='lhws-search-by-name-eye-image' title='Click to view this house' alt='view icon' src='images/eye1.png' width='200' height='88'>" + "</span>" + "</span>" + "<span class='lhws-search-by-name-name'>" + hilitesearchterm(searchterm, name) + "</span>" + "<span class='lhws-search-by-name-parents'>" + hilitesearchterm(searchterm, parents) + "</span>" + "<span class='lhws-search-by-name-children'>" + hilitesearchterm(searchterm, children) + "</span>" + "</div>"
                }
            })
        }
        result.innerHTML = resultHTML
    })
}

function showSearchByType() {
    let headerHTML = assemblePageHeader("THE LAGO HEIGHTS WEB SITE", "search", "Search By Number or Name");
    togglePickerOff();
    let lhwsoverlay = document.getElementById("lhws-search-overlay");
    tableHTML = "";
    tableHTML += "<div class='lhws-search-table-wrapper'>";
    tableHTML += "<div class='lhws-search-TableRow'>";
    tableHTML += "<div class='lhws-search-TableCell lhws-search-display-top'> </div>";
    tableHTML += "<div class='lhws-search-TableCell lhws-search-display-middle lhws-search-by-type-filter'>";
    tableHTML += "<div class='lhws-search-by-type-filter-spacer'>";
    tableHTML += "<input type='radio' id='lhwsByNumber' name='lhwsSearchtype' onclick='showSearchByNumber()'><label for='lhwsByNumber'>Search by house number</label>";
    tableHTML += "</div>";
    tableHTML += "<div class='lhws-search-by-type-filter-spacer'>";
    tableHTML += "<input type='radio' id='lhwsByName' name='lhwsSearchtype' onclick='showSearchByName()'><label for='lhwsByName'>Search by name</label>";
    tableHTML += "</div>";
    tableHTML += "</div>";
    tableHTML += "<div class='lhws-search-TableCell lhws-search-display-middle'> </div>";
    tableHTML += "<div class='lhws-search-TableCell lhws-search-display-bottom'> </div>";
    tableHTML += "</div>";
    tableHTML += "</div>";
    lhwsoverlay.style.display = "block";
    lhwsoverlay.innerHTML = headerHTML;
    lhwsoverlay.innerHTML += tableHTML
}

function lhwsStreetsAndHouses(returnoption) {
    function readHousesFromScratchpad() {
        let scratchpadHouses = document.querySelector(".lhws-scratchpad-houses");
        let housesStr = scratchpadHouses.innerHTML;
        housesStr = housesStr.slice(3, -3);
        let housesArr = JSON.parse(housesStr);
        return housesArr
    }
    let crossroads = [{
        street: 600,
        crossroad1: 618,
        crossroad2: 640
    }, {
        street: 700,
        crossroad1: 718,
        crossroad2: 740
    }, {
        street: 800,
        crossroad1: 819,
        crossroad2: 841
    }, {
        street: 900,
        crossroad1: 918,
        crossroad2: 940
    }, {
        street: 1000,
        crossroad1: 1006,
        crossroad2: 1040
    }];
    let streets = [{
        from: 600,
        to: 653,
        name: "600 Street",
        naam: "Fortheuvelstraat"
    }, {
        from: 700,
        to: 752,
        name: "700 Street",
        naam: "Paradijsheuvelstraat"
    }, {
        from: 742,
        to: 752,
        name: "700 Street",
        naam: "Koolbaaibergstraat"
    }, {
        from: 800,
        to: 841,
        name: "800 Street",
        naam: "Quillstraat"
    }, {
        from: 900,
        to: 941,
        name: "900 Street",
        naam: "Mount Scenerystraat"
    }, {
        from: 1000,
        to: 1040,
        name: "1000 Street",
        naam: "Lago Heightsstraat"
    }];
    let housesStr = readHousesFromScratchpad();
    let housesNum = [];
    housesStr.forEach(function(house, index) {
        housesNum[index] = parseInt(house)
    });
    if (returnoption === "streets") {
        return streets
    }
    if (returnoption === "housesNum") {
        return housesNum
    }
    if (returnoption === "houses") {
        return housesStr
    }
    if (returnoption === "crossroads") {
        return crossroads
    }
    if (returnoption.slice(0, 6) === "street" || (returnoption.slice(0, 6) === "straat" && returnoption.slice(6, 7) !== "s")) {
        let house = returnoption.slice(6);
        streets.forEach(function(street) {
            if (parseInt(house) >= street.from && parseInt(house) <= street.to) {
                if (returnoption.slice(0, 6) === "straat") {
                    result = street.naam
                } else {
                    result = street.name
                }
            }
        });
        return result
    }
}

function crossroadCheck(streetnumber, southhouse, northhouse) {
    let crossroads = lhwsStreetsAndHouses("crossroads");
    let resultHTML = "";
    let index = crossroads.findIndex(function(item) {
        return item.street == streetnumber
    });
    if (streetnumber !== 800) {
        if (parseInt(southhouse) === crossroads[index].crossroad1 || parseInt(southhouse) === crossroads[index].crossroad2) {
            if (parseInt(southhouse) !== 618 && parseInt(southhouse) !== 640 && parseInt(southhouse) !== 940 && parseInt(southhouse) !== 1006 && parseInt(southhouse) !== 1040) {
                resultHTML += "<div class='lhws-search-by-number-result-TableRow'>";
                resultHTML += "<div class='lhws-search-by-number-result-TableCell lhws-search-by-number-result-crossroad'>Crossroad</div>";
                resultHTML += "<div class='lhws-search-by-number-result-TableCell lhws-search-by-number-result-road'>Road</div>";
                resultHTML += "<div class='lhws-search-by-number-result-TableCell lhws-search-by-number-result-crossroad'>Crossroad</div>";
                resultHTML += "</div>"
            }
            if (parseInt(southhouse) === 618 || parseInt(southhouse) === 640) {
                resultHTML += "<div class='lhws-lhws-search-by-number-result-TableRow'>";
                resultHTML += "<div class='lhws-search-by-number-result-TableCell lhws-search-by-number-result-vacant'>Vacant</div>";
                resultHTML += "<div class='lhws-search-by-number-result-TableCell lhws-search-by-number-result-road'>Road</div>";
                resultHTML += "<div class='lhws-search-by-number-result-TableCell lhws-search-by-number-result-crossroad'>Crossroad</div>";
                resultHTML += "</div>"
            }
            if (parseInt(southhouse) === 1006) {
                resultHTML += "<div class='lhws-lhws-search-by-number-result-TableRow'>";
                resultHTML += "<div class='lhws-search-by-number-result-TableCell lhws-search-by-number-result-crossroad'>Crossroad</div>";
                resultHTML += "<div class='lhws-search-by-number-result-TableCell lhws-search-by-number-result-road'>Road</div>";
                resultHTML += "<div class='lhws-search-by-number-result-TableCell lhws-search-by-number-result-vacant'Vacant</div>";
                resultHTML += "</div>"
            }
        }
    } else {
        if (parseInt(northhouse) === crossroads[index].crossroad1) {
            resultHTML += "<div class='lhws-lhws-search-by-number-result-TableRow'>";
            resultHTML += "<div class='lhws-search-by-number-result-TableCell lhws-search-by-number-result-crossroad'>Crossroad</div>";
            resultHTML += "<div class='lhws-search-by-number-result-TableCell lhws-search-by-number-result-road'>Road</div>";
            resultHTML += "<div class='lhws-search-by-number-result-TableCell lhws-search-by-number-result-crossroad'>Crossroad</div>";
            resultHTML += "</div>"
        }
    }
    return resultHTML
}

function displayHousesByStreet(streetnumber, streetname, straatnaam, northsideArr, southsideArr, housecount) {
    let resultHTML = "";
    resultHTML += "<div class='lhws-search-by-number-result-Table'>";
    resultHTML += "<div class='lhws-search-by-number-result-TableRow'>";
    resultHTML += "<div class='lhws-search-by-number-result-TableCell lhws-search-by-number-result-header'>";
    resultHTML += streetname + " - " + straatnaam + " (" + housecount + " houses)";
    resultHTML += "</div>";
    resultHTML += "</div>";
    resultHTML += "<div class='lhws-search-by-number-result-TableRow'>";
    resultHTML += "<div class='lhws-search-by-number-result-TableCell lhws-search-by-number-result-header'>";
    resultHTML += " ";
    resultHTML += "</div>";
    resultHTML += "</div>";
    resultHTML += "<div class='lhws-search-by-number-result-TableRow'>";
    resultHTML += "<div class='lhws-search-by-number-result-TableCell lhws-search-by-number-result-crossroad'>Crossroad</div>";
    resultHTML += "<div class='lhws-search-by-number-result-TableCell lhws-search-by-number-result-road'>Road</div>";
    resultHTML += "<div class='lhws-search-by-number-result-TableCell lhws-search-by-number-result-crossroad'>Crossroad</div>";
    resultHTML += "</div>";
    southsideArr.forEach(function(value, index) {
        resultHTML += "<div class='lhws-search-by-number-result-TableRow'>";
        if (southsideArr[index] === null && northsideArr[index] === null) {
            resultHTML += "<div class='lhws-search-by-number-result-TableCell lhws-search-by-number-result-vacant'>Vacant</div>";
            resultHTML += "<div class='lhws-search-by-number-result-TableCell lhws-search-by-number-result-road'>Road</div>";
            resultHTML += "<div class='lhws-search-by-number-result-TableCell lhws-search-by-number-result-vacant'>Vacant</div>"
        }
        if (southsideArr[index] === null && northsideArr[index] !== null) {
            if (northsideArr[index] === "649") {
                resultHTML += "<div class='lhws-search-by-number-result-TableCell lhws-search-by-number-result-crossroad'>Crossroad</div>"
            } else {
                resultHTML += "<div class='lhws-search-by-number-result-TableCell lhws-search-by-number-result-vacant'>Vacant</div>"
            }
            resultHTML += "<div class='lhws-search-by-number-result-TableCell lhws-search-by-number-result-road'>Road</div>";
            resultHTML += "<div class='lhws-search-by-number-result-TableCell lhws-search-by-number-result-house' title='Click to view this house'" + " onclick=\"openNav('searchnumhouse" + northsideArr[index] + "')\">" + northsideArr[index] + "</div>"
        }
        if (southsideArr[index] !== null && northsideArr[index] === null) {
            resultHTML += "<div class='lhws-search-by-number-result-TableCell lhws-search-by-number-result-house' title='Click to view this house'" + " onclick=\"openNav('searchnumhouse" + southsideArr[index] + "')\">" + southsideArr[index] + "</div>";
            resultHTML += "<div class='lhws-search-by-number-result-TableCell lhws-search-by-number-result-road'>Road</div>";
            resultHTML += "<div class='lhws-search-by-number-result-TableCell lhws-search-by-number-result-vacant'>Vacant</div>"
        }
        if (southsideArr[index] !== null && northsideArr[index] !== null) {
            resultHTML += "<div class='lhws-search-by-number-result-TableCell lhws-search-by-number-result-house' title='Click to view this house'" + " onclick=\"openNav('searchnumhouse" + southsideArr[index] + "')\">" + southsideArr[index] + "</div>";
            resultHTML += "<div class='lhws-search-by-number-result-TableCell lhws-search-by-number-result-road'> </div>";
            resultHTML += "<div class='lhws-search-by-number-result-TableCell lhws-search-by-number-result-house' title='Click to view this house'" + " onclick=\"openNav('searchnumhouse" + northsideArr[index] + "')\">" + northsideArr[index] + "</div>"
        }
        resultHTML += "</div>";
        resultHTML += crossroadCheck(streetnumber, southsideArr[index], northsideArr[index])
    });
    resultHTML += "<div class='lhws-search-by-number-result-TableRow'>";
    resultHTML += "<div class='lhws-search-by-number-result-TableCell lhws-search-by-number-result-crossroad'>Crossroad</div>";
    resultHTML += "<div class='lhws-search-by-number-result-TableCell lhws-search-by-number-result-road'>Road</div>";
    resultHTML += "<div class='lhws-search-by-number-result-TableCell lhws-search-by-number-result-crossroad'>Crossroad</div>";
    resultHTML += "</div>";
    resultHTML += "</div>";
    let result = document.querySelector(".lhws-search-by-number-result");
    result.style.display = "block";
    result.innerHTML = resultHTML
}

function assembleHousesByStreet(streetnumber) {
    let streets = lhwsStreetsAndHouses("streets");
    let houses = lhwsStreetsAndHouses("houses");
    let streetArr = [];
    let from = 0;
    let to = 0;
    let streetname = "";
    let straatnaam = "";
    streets.forEach(function(street, index) {
        if (street.from === streetnumber) {
            for (let i = street.from; i <= street.to; i++) {
                streetArr[i - streetnumber] = null
            }
            from = street.from;
            to = street.to;
            streetname = street.name;
            straatnaam = street.naam
        }
    });
    let arrindex = 0;
    houses.forEach(function(house, index) {
        if (house >= from && house <= to) {
            arrindex = house % streetnumber;
            streetArr[arrindex] = house
        }
    });
    let northsouthlength = 0;
    if (streetArr.length % 2 === 0) {
        northsouthlength = streetArr.length / 2
    } else {
        northsouthlength = (streetArr.length + 1) / 2
    }
    let northsideArr = [];
    let southsideArr = [];
    for (i = 0; i < northsouthlength; i++) {
        northsideArr[i] = null;
        southsideArr[i] = null
    }
    let northindex = 0;
    let southindex = 0;
    streetArr.forEach(function(value, index) {
        if (index % 2 === 0) {
            if (index === 0) {
                southsideArr[0] = streetArr[0]
            } else {
                southsideArr[0.5 * index] = streetArr[index]
            }
        } else {
            if (index === 1) {
                northsideArr[0] = streetArr[1]
            } else {
                northsideArr[0.5 * index - 0.5] = streetArr[index]
            }
        }
    });
    let filteredsouthsideArr = southsideArr.filter(function(item) {
        return item != null
    });
    let filterednorthsideArr = northsideArr.filter(function(item) {
        return item != null
    });
    let housecount = filteredsouthsideArr.length + filterednorthsideArr.length;
    displayHousesByStreet(streetnumber, streetname, straatnaam, northsideArr, southsideArr, housecount)
}

function showSearchByNumber() {
    let headerHTML = assemblePageHeader("THE LAGO HEIGHTS WEB SITE", "searchnum", "Search By Number");
    togglePickerOff();
    let lhwsoverlay = document.getElementById("lhws-search-overlay");
    document.querySelector(".lhws-overlay").style.display = "none";
    document.querySelector(".lhws-search-overlay").style.display = "block";
    tableHTML = "";
    tableHTML += "<div class='lhws-search-table-wrapper'>";
    tableHTML += "<div class='lhws-search-TableRow'>";
    tableHTML += "<div class='lhws-search-TableCell lhws-search-display-top'> </div>";
    tableHTML += "<div class='lhws-search-TableCell lhws-search-display-middle lhws-search-by-type-filter'>";
    tableHTML += "<div class='lhws-search-by-number-filter-spacer'>";
    tableHTML += "<input type='radio' id='the600street' name='lhstreets' onclick='assembleHousesByStreet(600)'><label for='lhstreets'>600 Street</label>";
    tableHTML += "</div>";
    tableHTML += "<div class='lhws-search-by-number-filter-spacer'>";
    tableHTML += "<input type='radio' id='the700street' name='lhstreets' onclick='assembleHousesByStreet(700)'><label for='lhstreets'>700 Street</label>";
    tableHTML += "</div>";
    tableHTML += "<div class='lhws-search-by-number-filter-spacer'>";
    tableHTML += "<input type='radio' id='the800street' name='lhstreets' onclick='assembleHousesByStreet(800)'><label for='lhstreets'>800 Street</label>";
    tableHTML += "</div>";
    tableHTML += "<div class='lhws-search-by-number-filter-spacer'>";
    tableHTML += "<input type='radio' id='the900street' name='lhstreets' onclick='assembleHousesByStreet(900)'><label for='lhstreets'>900 Street</label>";
    tableHTML += "</div>";
    tableHTML += "<div class='lhws-search-by-number-filter-spacer'>";
    tableHTML += "<input type='radio' id='the1000street' name='lhstreets' onclick='assembleHousesByStreet(1000)'><label for='lhstreets'>1000 Street</label>";
    tableHTML += "</div>";
    tableHTML += "</div>";
    tableHTML += "<div class='lhws-search-TableCell lhws-search-display-middle'> </div>";
    tableHTML += "<div class='lhws-search-TableCell lhws-search-by-number-result lhws-search-display-middle'></div>";
    tableHTML += "<div class='lhws-search-TableCell lhws-search-display-bottom'> </div>";
    tableHTML += "</div>";
    tableHTML += "</div>";
    lhwsoverlay.style.display = "block";
    lhwsoverlay.innerHTML = headerHTML;
    lhwsoverlay.innerHTML += tableHTML
}

function mousein(id) {
    id = "_" + id;
    let rect = document.getElementById(id).previousElementSibling.getBoundingClientRect();
    document.getElementById(id).previousElementSibling.setAttribute("class", "lhws-rect-mouse-in");
    document.getElementById(id).setAttribute("class", "lhws-text-mouse-in");
    document.getElementById(id).children[0].style.fill = "#00000000";
    document.getElementById(id).children[2].style.fill = "#00000000"
}

function mouseout(id) {
    id = "_" + id;
    document.getElementById(id).previousElementSibling.setAttribute("class", "lhws-rect");
    document.getElementById(id).setAttribute("class", "lhws-text")
}

function makeHouseSVGElements(house, x, y, width, height) {
    option = "house";
    house = Number(house);
    x = Number(x);
    y = Number(y);
    width = Number(width);
    height = Number(height);
    const svgns = "http://www.w3.org/2000/svg";
    let newRect = document.createElementNS(svgns, "rect");
    newRect.setAttribute("class", "lhws-rect");
    newRect.setAttribute("x", x);
    newRect.setAttribute("y", y);
    newRect.setAttribute("width", width);
    newRect.setAttribute("height", height);
    newRect.setAttribute("onclick", "openNav('searchmap" + option + house + "')");
    newRect.setAttribute("onmouseover", "mousein('" + house + "')");
    newRect.setAttribute("onmouseout", "mouseout('" + house + "')");
    newRect.style.pointerEvents = "all";
    let newText = document.createElementNS(svgns, "text");
    newText.setAttribute("id", "_" + house);
    newText.setAttribute("class", "lhws-text");
    newText.setAttribute("onclick", "openNav('searchmap" + option + house + "')");
    newText.setAttribute("onmouseover", "mousein('" + house + "')");
    newText.setAttribute("onmouseout", "mouseout('" + house + "')");
    const svg = document.querySelector(".lhws-home-page-svg-image");
    svg.appendChild(newRect);
    svg.appendChild(newText);
    document.getElementById("_" + house).textContent = house;
    let xOffset = 0;
    let yOffset1 = 0;
    let yOffset2 = 0;
    let yOffset3 = 0;
    if (house >= 1000) {
        xOffset = 16;
        yOffset1 = 11;
        yOffset2 = 22;
        yOffset3 = 33
    } else {
        xOffset = 17;
        yOffset1 = 11;
        yOffset2 = 22;
        yOffset3 = 33
    }
    let newTspan1 = document.createElementNS(svgns, "tspan");
    newTspan1.setAttribute("x", x + xOffset);
    newTspan1.setAttribute("y", y + yOffset1);
    newTspan1.setAttribute("text-anchor", "middle");
    let newTspan2 = document.createElementNS(svgns, "tspan");
    newTspan2.setAttribute("x", x + xOffset);
    newTspan2.setAttribute("y", y + yOffset2);
    newTspan2.setAttribute("text-anchor", "middle");
    let newTspan3 = document.createElementNS(svgns, "tspan");
    newTspan3.setAttribute("x", x + xOffset);
    newTspan3.setAttribute("y", y + yOffset3);
    newTspan3.setAttribute("text-anchor", "middle");
    document.getElementById("_" + house).appendChild(newTspan1);
    document.getElementById("_" + house).appendChild(newTspan2);
    document.getElementById("_" + house).appendChild(newTspan3);
    document.getElementById("_" + house).children[0].textContent = house;
    document.getElementById("_" + house).children[1].textContent = house;
    document.getElementById("_" + house).children[2].textContent = house
}

function applyHoverCodeToSVGImage() {
    fetch('js/mapcoordinates.json')
        .then(function(response) { return response.json(); })
        .then(function(mapcoordinates) {
            mapcoordinates.forEach(function(house) {
                makeHouseSVGElements(house.house, house.x, house.y, house.width, house.height)
            })
        })
        .catch(function(error) {
            console.error('Error loading map coordinates:', error)
        })
}

function addNewComment() {
    document.querySelector(".lhws-add-comment-wrap").style.display = "none";
    document.querySelector(".lhws-add-comment").style.display = "none";
    document.querySelector(".lhws-hide-comment-wrap").style.display = "block";
    document.querySelector(".lhws-hide-comment").style.display = "block";
    document.querySelector(".lhws-comment-iframe-wrap").style.display = "block";
    document.querySelector(".lhws-comment-iframe").style.display = "block";
    document.querySelector(".lhws-comments-wrap").style.display = "none"
}

function hideCommentForm(source, house) {
    let option = "comments";
    document.querySelector(".lhws-add-comment-wrap").style.display = "block";
    document.querySelector(".lhws-add-comment").style.display = "block";
    document.querySelector(".lhws-hide-comment-wrap").style.display = "none";
    document.querySelector(".lhws-hide-comment").style.display = "none";
    document.querySelector(".lhws-comment-iframe-wrap").style.display = "none";
    document.querySelector(".lhws-comment-iframe").style.display = "none";
    document.querySelector(".lhws-comments-wrap").style.display = "block";
    showHouse(source, house, option)
}

function sortorder(resultArr) {
    let date = "";
    let sortkeyArr = [];
    let sortorderArr = [];
    let monthArr = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    resultArr.forEach(function(comment, index) {
        date = comment[8].trim().split("-");
        monthNum = monthArr.indexOf(date[1]);
        monthStr = (monthNum < 10) ? "0" + monthNum.toString() : monthNum.toString();
        sortkey = date[2] + monthStr + date[0] + index;
        sortkeyArr.push(sortkey)
    });
    sortedkeyArr = sortkeyArr.reverse();
    sortedkeyArr.forEach(function(sortkey) {
        index = sortkey.slice(8);
        sortorderArr.push(index)
    });
    return sortorderArr
}

function assembleCommentsPanel2(resultStr, source, house) {
    let lhwscommentspanel = document.querySelector(".lhws-comments-panel");
    let commentsHTML = "";
    commentsHTML += loadingDots();
    commentsHTML += "<div class='lhws-panel-label lhws-add-comment-wrap' onclick='addNewComment()'>";
    commentsHTML += "<div class='lhws-add-comment'>Add a new comment</div>";
    commentsHTML += "</div>";
    commentsHTML += "<div class='lhws-panel-label lhws-hide-comment-wrap'" + "onclick=\"hideCommentForm('" + source + "','" + house + "')\">";
    commentsHTML += "<div class='lhws-hide-comment'>Hide comment form</div>";
    commentsHTML += "</div>";
    commentsHTML += "<div class='lhws-comments-wrap'>";
    resultArr = JSON.parse(resultStr);
    let sortorderArr = [];
    if (resultArr[0][0] === '000') {
        sortorderArr = [0]
    } else {
        sortorderArr = sortorder(resultArr)
    }
    sortorderArr.forEach(function(sortindex) {
        comment = resultArr[sortindex];
        if (comment[0] === '000') {
            commentsHTML += "<div class='lhws-panel-label'>";
            commentsHTML += "NO COMMENTS FOUND FOR " + house;
            commentsHTML += "</div>"
        } else {
            commentsHTML += "<div class='lhws-panel-label lhws-comment-subject-label'>";
            commentsHTML += "<span class='lhws-comment-left-marker'></span>";
            commentsHTML += "<span style='padding-right: 10px'></span>";
            commentsHTML += "Subject";
            commentsHTML += "<span style='padding-left: 10px'></span>";
            commentsHTML += "<span class='lhws-comment-right-marker'></span>";
            commentsHTML += "</div>";
            commentsHTML += "<div class='lhws-panel-value lhws-comment-subject-value'>";
            commentsHTML += comment[2];
            commentsHTML += "</div>";
            commentsHTML += "<div class='lhws-panel-label'>";
            commentsHTML += "Author";
            commentsHTML += "</div>";
            commentsHTML += "<div class='lhws-panel-value'>";
            commentsHTML += titleCase(comment[3]);
            commentsHTML += "</div>";
            commentsHTML += "<div class='lhws-panel-underline'>";
            commentsHTML += "</div>";
            commentsHTML += "<div class='lhws-panel-label'>";
            commentsHTML += "Date";
            commentsHTML += "</div>";
            commentsHTML += "<div class='lhws-panel-value'>";
            commentsHTML += comment[8];
            commentsHTML += "</div>";
            commentsHTML += "<div class='lhws-panel-underline'>";
            commentsHTML += "</div>";
            commentsHTML += "<div class='lhws-panel-label'>";
            commentsHTML += "Comment";
            commentsHTML += "</div>";
            commentsHTML += "<div class='lhws-panel-value'>";
            commentsHTML += comment[4];
            commentsHTML += "</div>";
            commentsHTML += "<div class='lhws-panel-underline'>";
            commentsHTML += "</div>"
        }
    });
    commentsHTML += "</div>";
    commentsHTML += showCommentPage(house);
    lhwscommentspanel.innerHTML = commentsHTML;
    checkIframeLoaded(".lhws-comment-iframe")
}

function assembleCommentsPanel(source, house) {
    let lhwscommentspanel = document.querySelector(".lhws-comments-panel");
    let commentsHTML = "";
    commentsHTML += "<div class='lhws-panel-label'>";
    commentsHTML += "Comments are not available in offline mode.";
    commentsHTML += "</div>";
    lhwscommentspanel.innerHTML = commentsHTML
}

function assembleFamiliesPanel(house) {
    let lhwsfamiliespanel = document.querySelector(".lhws-families-panel");
    let scratchpadFamilies = document.querySelector(".lhws-scratchpad-families");
    let familiesHTML = "";
    let familiesStr = scratchpadFamilies.innerHTML;
    familiesStr = familiesStr.slice(4, -4);
    familiesArr = familiesStr.split("|");
    familiesArr.forEach(function(family, index) {
        familyArr = family.split("^");
        if (familyArr[0] === house) {
            familiesHTML += "<div class='lhws-panel-name'>";
            familiesHTML += familyArr[1] ? familyArr[1].toUpperCase() : "Unknown";
            familiesHTML += "</div>";
            familiesHTML += "<div class='lhws-panel-label'>";
            familiesHTML += "Parents";
            familiesHTML += "</div>";
            familiesHTML += "<div class='lhws-panel-value lhws-families-capitalize'>";
            familiesHTML += familyArr[2] ? familyArr[2] : "Unknown";
            familiesHTML += "</div>";
            familiesHTML += "<div class='lhws-panel-underline'>";
            familiesHTML += "</div>";
            familiesHTML += "<div class='lhws-panel-label'>";
            familiesHTML += "Children";
            familiesHTML += "</div>";
            familiesHTML += "<div class='lhws-panel-value lhws-families-capitalize'>";
            familiesHTML += familyArr[3] ? familyArr[3] : "Unknown";
            familiesHTML += "</div>";
            familiesHTML += "<div class='lhws-panel-underline'>";
            familiesHTML += "</div>";
            familiesHTML += "<div class='lhws-panel-label'>";
            familiesHTML += "From/To";
            familiesHTML += "</div>";
            familiesHTML += "<div class='lhws-panel-value lhws-families-capitalize'>";
            familiesHTML += familyArr[4] ? familyArr[4] : "Unknown";
            familiesHTML += " - ";
            familiesHTML += familyArr[5] ? familyArr[5] : "Unknown";
            familiesHTML += "</div>";
            familiesHTML += "<div class='lhws-panel-underline'>";
            familiesHTML += "</div>"
        }
    });
    if (!familiesHTML) {
        familiesHTML += "<div class='lhws-panel-label'>";
        familiesHTML += "NO FAMILIES FOUND";
        familiesHTML += "</div>"
    }
    lhwsfamiliespanel.innerHTML = familiesHTML
}

function assembleHousePanel(house) {
    let lhwshousepanel = document.querySelector(".lhws-house-panel");
    let houseHTML = "";
    houseHTML += "<div class='lhws-panel-label'>";
    houseHTML += "House Number";
    houseHTML += "</div>";
    houseHTML += "<div class='lhws-panel-value'>";
    houseHTML += house;
    houseHTML += "</div>";
    houseHTML += "<div class='lhws-panel-underline'>";
    houseHTML += "</div>";
    houseHTML += "<div class='lhws-panel-label'>";
    houseHTML += "Original Street";
    houseHTML += "</div>";
    houseHTML += "<div class='lhws-panel-value'>";
    houseHTML += lhwsStreetsAndHouses("street" + house);
    houseHTML += "</div>";
    houseHTML += "<div class='lhws-panel-underline'>";
    houseHTML += "</div>";
    houseHTML += "<div class='lhws-panel-label'>";
    houseHTML += "Current Street";
    houseHTML += "</div>";
    houseHTML += "<div class='lhws-panel-value'>";
    houseHTML += lhwsStreetsAndHouses("straat" + house);
    houseHTML += "</div>";
    houseHTML += "<div class='lhws-panel-underline'>";
    houseHTML += "</div>";
    lhwshousepanel.innerHTML = houseHTML
}

function showHouse(source, house, displayoption) {
    let lhwsoverlay = document.querySelector(".lhws-overlay");
    let lhwssearchoverlay = document.querySelector(".lhws-search-overlay");
    let headerHTML = assemblePageHeader("THE LAGO HEIGHTS WEB SITE", source, "House " + house);
    let lhwshousesStr = document.querySelector(".lhws-scratchpad-houses").innerHTML.slice(3, -3);
    let lhwshousesArr = JSON.parse(lhwshousesStr);
    let previoushouseidx = (lhwshousesArr.indexOf(house) - 1 >= 0) ? lhwshousesArr.indexOf(house) - 1 : -1;
    let nexthouseidx = (lhwshousesArr.indexOf(house) + 1 < lhwshousesArr.length) ? lhwshousesArr.indexOf(house) + 1 : -1;
    let previoushouse = lhwshousesArr[previoushouseidx];
    let nexthouse = lhwshousesArr[nexthouseidx];
    let lhwsHouseDisplayPanelHTML = "";
    lhwsHouseDisplayPanelHTML += "<div class='lhws-topmenu-col1 lhws-box'> </div>";
    lhwsHouseDisplayPanelHTML += "<div class='lhws-topmenu-col2 lhws-box'>";
    lhwsHouseDisplayPanelHTML += "<div class='lhws-topmenu-col2-house-Btn lhws-button lhws-topmenu-button lhws-box'" + "onclick=\"showHouse('" + source + "','" + house + "','" + "house" + "')\"" + ">HOUSE</div>";
    lhwsHouseDisplayPanelHTML += "<div class='lhws-topmenu-col2-families-Btn lhws-button lhws-topmenu-button lhws-box'" + "onclick=\"showHouse('" + source + "','" + house + "','" + "families" + "')\"" + ">FAMILIES</div>";
    lhwsHouseDisplayPanelHTML += "<div class='lhws-topmenu-col2-comments-Btn lhws-button lhws-topmenu-button lhws-box'" + "onclick=\"showHouse('" + source + "','" + house + "','" + "comments" + "')\"" + ">COMMENTS</div>";
    lhwsHouseDisplayPanelHTML += "</div>";
    lhwsHouseDisplayPanelHTML += "<div class='lhws-sidemenu-col1 lhws-box'></div>";
    lhwsHouseDisplayPanelHTML += "<div class='lhws-sidemenu-col1 lhws-box'>";
    lhwsHouseDisplayPanelHTML += "<div class='lhws-sidemenu-col1-house-Btn lhws-button lhws-sidemenu-button lhws-box'" + "onclick=\"showHouse('" + source + "','" + house + "','" + "house" + "')\"" + ">HOUSE</div>";
    lhwsHouseDisplayPanelHTML += "<div class='lhws-sidemenu-col1-families-Btn lhws-button lhws-sidemenu-button lhws-box'" + "onclick=\"showHouse('" + source + "','" + house + "','" + "families" + "')\"" + ">FAMILIES</div>";
    lhwsHouseDisplayPanelHTML += "<div class='lhws-sidemenu-col1-comments-Btn lhws-button lhws-sidemenu-button lhws-box'" + "onclick=\"showHouse('" + source + "','" + house + "','" + "comments" + "')\"" + ">COMMENTS</div>";
    lhwsHouseDisplayPanelHTML += "</div>";
    lhwsHouseDisplayPanelHTML += "<div class='lhws-display-panel-col2 lhws-box'>";
    lhwsHouseDisplayPanelHTML += "<div class='lhws-panel-header lhws-box'></div>";
    lhwsHouseDisplayPanelHTML += "<div class='lhws-house-panel lhws-box'></div>";
    lhwsHouseDisplayPanelHTML += "<div class='lhws-families-panel lhws-box'></div>";
    lhwsHouseDisplayPanelHTML += "<div class='lhws-comments-panel lhws-box'></div>";
    lhwsHouseDisplayPanelHTML += "</div>";
    lhwsoverlay.style.display = "block";
    lhwssearchoverlay.style.display = "none";
    let overlayHTML = "";
    lhwsoverlay.innerHTML = headerHTML;
    lhwsoverlay.innerHTML += overlayHTML;
    lhwsoverlay.innerHTML += lhwsHouseDisplayPanelHTML;
    let lhwshousepanel = document.querySelector(".lhws-house-panel");
    let lhwsfamiliespanel = document.querySelector(".lhws-families-panel");
    let lhwscommentspanel = document.querySelector(".lhws-comments-panel");
    let lhwspanelheader = document.querySelector(".lhws-panel-header");
    let lhwstopmenucol2houseBtn = document.querySelector(".lhws-topmenu-col2-house-Btn");
    let lhwstopmenucol2familiesBtn = document.querySelector(".lhws-topmenu-col2-families-Btn");
    let lhwstopmenucol2commentsBtn = document.querySelector(".lhws-topmenu-col2-comments-Btn");
    let lhwssidemenucol1houseBtn = document.querySelector(".lhws-sidemenu-col1-house-Btn");
    let lhwssidemenucol1familiesBtn = document.querySelector(".lhws-sidemenu-col1-families-Btn");
    let lhwssidemenucol1commentsBtn = document.querySelector(".lhws-sidemenu-col1-comments-Btn");
    let lhwshouseheaderHTML = "";
    lhwshouseheaderHTML += "<div class='lhws-househeader'>";
    lhwshouseheaderHTML += "<div>";
    if (previoushouseidx !== -1) {
        lhwshouseheaderHTML += "<span class='lhws-left-spacer'><span class='lhws-left-arrow' title='Go to: " + previoushouse + "' onclick=\"showHouse('" + source + "','" + previoushouse + "','house')\"></span></span>"
    }
    lhwshouseheaderHTML += "HOUSE";
    if (nexthouseidx !== -1) {
        lhwshouseheaderHTML += "<span class='lhws-right-spacer'><span class='lhws-right-arrow' title='Go to: " + nexthouse + "' onclick=\"showHouse('" + source + "','" + nexthouse + "','house')\"></span></span>"
    }
    lhwshouseheaderHTML += "</div>";
    lhwshouseheaderHTML += "</div>";
    let lhwsfamiliesheaderHTML = "<div class='lhws-familiesheader'>";
    lhwsfamiliesheaderHTML += "<div>";
    if (previoushouseidx !== -1) {
        lhwsfamiliesheaderHTML += "<span class='lhws-left-spacer'><span class='lhws-left-arrow' title='Go to: " + previoushouse + "' onclick=\"showHouse('" + source + "','" + previoushouse + "','families')\"></span></span>"
    }
    lhwsfamiliesheaderHTML += "FAMILIES";
    if (nexthouseidx !== -1) {
        lhwsfamiliesheaderHTML += "<span class='lhws-right-spacer'><span class='lhws-right-arrow' title='Go to: " + nexthouse + "' onclick=\"showHouse('" + source + "','" + nexthouse + "','families')\"></span></span>"
    }
    lhwsfamiliesheaderHTML += "</div>";
    lhwsfamiliesheaderHTML += "</div>";
    let lhwscommentsheaderHTML = "";
    lhwscommentsheaderHTML += "<div class='lhws-commentsheader'>COMMENTS";
    lhwscommentsheaderHTML += "<span class='lhws-commentsheader-note'>(Newest first)</span>";
    lhwscommentsheaderHTML += "</div>";
    assembleHousePanel(house);
    assembleFamiliesPanel(house);
    assembleCommentsPanel(source, house);

    function toggleOff(option) {
        if (option === "house") {
            lhwstopmenucol2houseBtn.style.color = "white";
            lhwstopmenucol2houseBtn.style.cursor = "pointer";
            lhwssidemenucol1houseBtn.style.color = "white";
            lhwssidemenucol1houseBtn.style.cursor = "pointer";
            lhwshousepanel.style.display = "none"
        }
        if (option === "families") {
            lhwstopmenucol2familiesBtn.style.color = "white";
            lhwstopmenucol2familiesBtn.style.cursor = "pointer";
            lhwssidemenucol1familiesBtn.style.color = "white";
            lhwssidemenucol1familiesBtn.style.cursor = "pointer";
            lhwsfamiliespanel.style.display = "none"
        }
        if (option === "comments") {
            lhwstopmenucol2commentsBtn.style.color = "white";
            lhwstopmenucol2commentsBtn.style.cursor = "pointer";
            lhwssidemenucol1commentsBtn.style.color = "white";
            lhwssidemenucol1commentsBtn.style.cursor = "pointer";
            lhwscommentspanel.style.display = "none"
        }
    }

    function toggleOn(option) {
        if (option === "house") {
            toggleOff("families");
            toggleOff("comments");
            lhwstopmenucol2houseBtn.style.color = "black";
            lhwstopmenucol2houseBtn.style.cursor = "default";
            lhwssidemenucol1houseBtn.style.color = "black";
            lhwssidemenucol1houseBtn.style.cursor = "default";
            lhwspanelheader.innerHTML = lhwshouseheaderHTML;
            lhwshousepanel.style.display = "block"
        }
        if (option === "families") {
            toggleOff("house");
            toggleOff("comments");
            lhwstopmenucol2familiesBtn.style.color = "black";
            lhwstopmenucol2familiesBtn.style.cursor = "default";
            lhwssidemenucol1familiesBtn.style.color = "black";
            lhwssidemenucol1familiesBtn.style.cursor = "default";
            lhwspanelheader.innerHTML = lhwsfamiliesheaderHTML;
            lhwsfamiliespanel.style.display = "block"
        }
        if (option === "comments") {
            toggleOff("house");
            toggleOff("families");
            lhwstopmenucol2commentsBtn.style.color = "black";
            lhwstopmenucol2commentsBtn.style.cursor = "default";
            lhwssidemenucol1commentsBtn.style.color = "black";
            lhwssidemenucol1commentsBtn.style.cursor = "default";
            lhwspanelheader.innerHTML = lhwscommentsheaderHTML;
            lhwscommentspanel.style.display = "block"
        }
    }
    toggleOn(displayoption)
}

function showDedication(overlayFileContent) {
    let overlay = document.getElementById("lhws-overlay");
    overlay.style.background = "rgba(0, 0, 0, 0.75)";
    let imgClose = "images/close-e1643312367824.png";
    let imgEdwin = "images/edwin.gif";
    let imgClosePrefix = "<img class='lhws-overlay-navigation-close-image' alt='close button' title='Close' onclick='closeNav()' src='";
    let imgCloseSuffix = "'>";
    let imgEdwinPrefix = "<img class='lhws-dedication-image' alt='Edwin photo' title='Edwin' src='";
    let imgEdwinSuffix = "'>";
    let overlayHTML = "";
    overlayHTML += "<div class='lhws-dedication'>";
    overlayHTML += "<div class='lhws-dedication-navigation'>";
    overlayHTML += imgClosePrefix + imgClose + imgCloseSuffix;
    overlayHTML += "</div>";
    overlayHTML += "<div class='lhws-dedication-image'>";
    overlayHTML += imgEdwinPrefix + imgEdwin + imgEdwinSuffix;
    overlayHTML += "</div>";
    overlayHTML += "<div class='lhws-dedication-column'>";
    overlayHTML += overlayFileContent;
    overlayHTML += "</div>";
    overlayHTML += "</div>";
    overlay.innerHTML = overlayHTML;
    showOverlayPage()
}

function showOverlayPage() {
    let overlayPage = document.getElementById("lhws-overlay");
    overlayPage.style.display = "block"
}

function hideOverlayPage() {
    let overlayPage = document.getElementById("lhws-overlay");
    overlayPage.style.display = "none"
}

function assembleOverlayPage(overlayFileTitle, overlayFileType, overlayFileContent) {
    if (overlayFileType === "dedication") {
        showDedication(overlayFileContent)
    } else {
        let overlay = document.getElementById("lhws-overlay");
        let overlayNote = "Adapted from Edwin's original site...disregard any references to embedded links.";
        let overlayHTML = "";
        overlayHTML += assemblePageHeader(overlayFileTitle, overlayFileType, overlayNote);
        overlayHTML += "<div class='lhws-overlay-content-body'>";
        overlayHTML += overlayFileContent;
        overlayHTML += "</div>";
        overlay.innerHTML = overlayHTML;
        showOverlayPage()
    }
}

function getOverlayPageContent(fileserver, filefolder, filename, codelibrary, code) {
    let localPath = 'content/';
    if (filefolder === 'lhws-html/stories') {
        localPath += 'stories/' + filename;
    } else {
        localPath += filename;
    }
    fetch(localPath)
        .then(function(response) { return response.text(); })
        .then(function(result) {
            let overlayPageContent = document.getElementById("lhws-overlay");
            let resultcode = result.substr(0, result.indexOf(":") + 1);
            let overlayFileContent = "";
            let overlayFileTitle = "";
            let overlayFileType = "";
            if (resultcode === "success:") {
                overlayFileContent = result.substr(resultcode.length, result.length - resultcode.length);
                overlayPageContent.innerHTML = overlayFileContent;
                overlayFileTitle = overlayPageContent.children[0].getAttribute("data-title");
                overlayFileType = overlayPageContent.children[0].getAttribute("data-type")
            } else {
                overlayFileContent = result;
                overlayPageContent.innerHTML = overlayFileContent;
                if (overlayPageContent.children[0]) {
                    overlayFileTitle = overlayPageContent.children[0].getAttribute("data-title") || filename;
                    overlayFileType = overlayPageContent.children[0].getAttribute("data-type") || "page"
                } else {
                    overlayFileTitle = filename;
                    overlayFileType = "page"
                }
            }
            overlayPageContent.innerHTML = "";
            if (filefolder === "lhws-html/stories") {
                overlayFileType = "story"
            }
            assembleOverlayPage(overlayFileTitle, overlayFileType, overlayFileContent)
        })
        .catch(function(error) {
            console.error('Error loading page:', error);
            let overlayPageContent = document.getElementById("lhws-overlay");
            assembleOverlayPage("FILE NOT FOUND", "error", "File not found: " + filename)
        })
}

function openNav(option) {
    let lhwsoverlay = document.getElementById("lhws-overlay");
    let lhwsSearchOverlay = document.getElementById("lhws-search-overlay");
    let fileserver = "";
    let filefolder = "lhws-html";
    let codelibrary = "";
    let code = "";
    let googlemapsurl = "https://www.google.com/maps/place/Lago+Heights,+San+Nicolas,+Aruba/@12.4354479,-69.8907104,17.27z/data=!4m5!3m4!1s0x8e853d1c73d3cf5b:0x24c3e70f54550950!8m2!3d12.4353189!4d-69.8902656";
    lhwsoverlay.style.background = "white";
    if (option === "dedication") {
        getOverlayPageContent(fileserver, filefolder, "edwin.html", codelibrary, code)
    }
    if (option === "about") {
        getOverlayPageContent(fileserver, filefolder, "about.html", codelibrary, code)
    }
    if (option === "history") {
        getOverlayPageContent(fileserver, filefolder, "history.html", codelibrary, code)
    }
    if (option === "stories") {
        getOverlayPageContent(fileserver, filefolder, "stories.html", codelibrary, code)
    }
    if (option === "contact") {
        showContactPage()
    }
    if (option.slice(9, 14) === "house") {
        showHouse(option.slice(0, 9), option.slice(14), "house")
    }
    if (option === "search") {
        showSearchByType()
    }
    if (option === "google") {
        window.open(googlemapsurl)
    }
}

function closeNav() {
    togglePickerOff();
    document.getElementById("lhws-overlay").innerHTML = "";
    document.getElementById("lhws-overlay").style.display = "none";
    document.getElementById("lhws-search-overlay").innerHTML = "";
    document.getElementById("lhws-search-overlay").style.display = "none"
}

function insertIcon(option) {
    let displayicon = "";
    let googleicon = "images/Google-Maps-2020-Icon-loogo-512.png";
    let searchicon = "images/view.png";
    let resultHTML = "";
    if (option === "google") {
        displayicon = googleicon
    } else {
        displayicon = searchicon
    }
    resultHTML = "<span class='lhws-home-page-navigation-icon'><img src='" + displayicon + "' alt='icon' height='20' width='20'> </span>";
    return resultHTML
}

function assembleHomePageNavigation() {
    let optionArr = ["dedication", "about", "history", "stories", "contact", "search", "google"];
    let searchicon = "images/view.png' width='16' height='16'";
    let mouseovercolor = " onMouseOver=" + '"' + "this.style.color=" + "'" + "#ff0000" + "'" + '"' + " onMouseOut=" + '"' + "this.style.color=" + "'" + "#367D5E" + "'" + '"';
    let resultHTML = "<div class='lhws-home-page-navigation'>";
    optionArr.forEach(function(option) {
        resultHTML += '<span onclick="';
        resultHTML += "openNav('";
        resultHTML += option;
        resultHTML += "')";
        resultHTML += '"';
        resultHTML += mouseovercolor;
        resultHTML += ">";
        if (option === "google" || option === "search") {
            resultHTML += insertIcon(option)
        }
        resultHTML += option.charAt(0).toUpperCase() + option.slice(1);
        resultHTML += "</span> | "
    });
    resultHTML = resultHTML.slice(0, -2);
    resultHTML += "</div>";
    return resultHTML
}

function assemblePageHeader(headername, navigation, headernote) {
    navigationArr = ["home", "dedication", "page", "story", "error", "undefined", "house", "search", "searchmap", "searchnam", "searchnum"];
    let clickfunction = "";
    let alttext = "";
    let titletext = "";
    let searchtype = "";
    if (navigation === "searchnam") {
        clickfunction = "showSearchByNumber()";
        alttext = "search by number";
        titletext = "Search By Number";
        searchtype = "By Number"
    }
    if (navigation === "searchnum") {
        clickfunction = "showSearchByName()";
        alttext = "search by name";
        titletext = "Search By Name";
        searchtype = "By Name"
    }
    let imgSearch = "images/view.png";
    let imgSearchPrefix = "<span title='" + titletext + "' onclick='" + clickfunction + "'><img class='lhws-page-header-navigation-search-image' alt='search button' src='";
    let imgSearchSuffix = "' width='42px' height='42px'><span class='lhws-page-header-navigation-searchtype'>" + searchtype + "</span></span>";
    let searchHTML = imgSearchPrefix + imgSearch + imgSearchSuffix;
    let imgLogo = "images/garland_logo.png";
    let imgLogoPrefix = "<img class='lhws-page-header-navigation-logo-image' onclick='back2homepage()' alt='site logo' src='";
    let imgLogoSuffix = "' width='80px' height='80px'>";
    let logoHTML = imgLogoPrefix + imgLogo + imgLogoSuffix;
    let imgClosePrefix = "<img class='lhws-page-header-navigation-close-image' alt='close button' title='Close' onclick='closeNav()' src='";
    let imgClose = "images/blackclose-1.png";
    let imgCloseSuffix = "'  width='32px' height='32px'>";
    let fileserver = "";
    let filefolder = "lhws-html";
    let filename = "stories.html";
    let codelibrary = "";
    let code = "";
    let return2stories = "getOverlayPageContent('" + fileserver + "','" + filefolder + "','" + filename + "','" + codelibrary + "','" + code + "')";
    let imgStoriesPrefix = "<img class='lhws-page-header-navigation-stories-image' alt='close button' title='Stories' onclick=\"" + return2stories + "\" src='";
    let imgStories = "images/blackhamburger-1.png";
    let imgStoriesSuffix = "'  width='32px' height='32px'>";
    let imgSpacer = "<span class='lhws-page-header-navigation-spacer'></span>";
    let headernameHTML = headername;
    let navigationHTML = "";
    if (navigation !== "home") {
        navigationHTML += "<span class='lhws-page-header-navigation-image-spacer'></span>";
        navigationHTML += "<span class='lhws-page-header-navigation-close-image-wrap'>" + imgClosePrefix + imgClose + imgCloseSuffix + "</span>"
    }
    if (navigation === "story") {
        navigationHTML += "<span class='lhws-page-header-navigation-image-spacer'></span>";
        navigationHTML += "<span class='lhws-page-header-navigation-stories-image-wrap'>" + imgStoriesPrefix + imgStories + imgStoriesSuffix + "</span>"
    }
    if (navigation === "searchnam" || navigation === "searchnum") {
        navigationHTML += "<span class='lhws-page-header-navigation-image-spacer'></span>";
        navigationHTML += "<span class='lhws-page-header-navigation-search-image-wrap'>" + imgSearchPrefix + imgSearch + imgSearchSuffix + "</span>"
    }
    let headernoteHTML = "";
    if (navigation === "home") {
        headernoteHTML += assembleHomePageNavigation()
    } else {
        if (headernote) {
            if (navigation === "house" || navigation === "searchmap") {
                headernoteHTML += "<span class='lhws-house-header-note'>"
            }
            if (navigation === "search" || navigation === "searchnam" || navigation === "searchnum") {
                headernoteHTML += "<span class='lhws-search-header-note'>"
            }
            headernoteHTML += headernote;
            if (navigation === "house" || navigation === "search" || navigation === "searchmap") {
                headernoteHTML += "</span>"
            }
        } else {
            headernoteHTML += " "
        }
    }
    let resultHTML = "";
    resultHTML += "<div class='lhws-page-header'>";
    resultHTML += "<div class='lhws-page-header-logo'>" + logoHTML + "</div>";
    let nameclass = "";
    if (navigation === "home") {
        nameclass = "lhws-home-page-header-name"
    } else {
        nameclass = "lhws-page-header-name"
    }
    resultHTML += "<div class='" + nameclass + "'>" + headernameHTML + "</div>";
    resultHTML += "<div class='lhws-page-header-navigation'>" + navigationHTML + "</div>";
    if (navigation !== "home") {
        resultHTML += "<div class='" + nameclass + "-mobile" + "'>" + headernameHTML + "</div>"
    }
    resultHTML += "<div class='lhws-page-header-note'>" + headernoteHTML + "</div>";
    resultHTML += "</div>";
    return resultHTML
}

function toggleSearchDisplay(element, toggle) {
    let lhwsSearchByTypeFilter = document.querySelector(".lhws-search-by-type-filter");
    let lhwsSearchByNameFilter = document.querySelector(".lhws-search-by-name-filter");
    let lhwsSearchByNumberFilter = document.querySelector(".lhws-search-by-number-filter");
    let lhwsSearchByTypeResult = document.querySelector(".lhws-search-by-type-result");
    let lhwsSearchByNameResult = document.querySelector(".lhws-search-by-name-result");
    let lhwsSearchByNumberResult = document.querySelector(".lhws-search-by-number-result");
    if (toggle === "on") {
        toggle = "block"
    } else {
        toggle = "none"
    }
    if (element === "lhwsSearchByTypeFilter") {
        lhwsSearchByTypeFilter.style.display = toggle
    }
    if (element === "lhwsSearchByNameFilter") {
        lhwsSearchByNameFilter.style.display = toggle
    }
    if (element === "lhwsSearchByNumberFilter") {
        lhwsSearchByNumberFilter.style.display = toggle
    }
    if (element === "lhwsSearchByTypeResult") {
        lhwsSearchByNameResult.style.display = toggle
    }
    if (element === "lhwsSearchByNameResult") {
        lhwsSearchByNameResult.style.display = toggle
    }
    if (element === "lhwsSearchByNumberResult") {
        lhwsSearchByNumberResult.style.display = toggle
    }
}

function toggleAllOn() {
    toggleSearchDisplay("lhwsSearchByTypeFilter", "on");
    toggleSearchDisplay("lhwsSearchByNameFilter", "on");
    toggleSearchDisplay("lhwsSearchByNumberFilter", "on");
    toggleSearchDisplay("lhwsSearchByTypeResult", "on");
    toggleSearchDisplay("lhwsSearchByNameResult", "on");
    toggleSearchDisplay("lhwsSearchByNumberResult", "on")
}

function writeResultToScratchpad(resultType, resultStr) {
    let scratchpad = document.querySelector(".lhws-scratchpad");
    let familiesHTML = "";
    let housesHTML = "";
    if (resultType === "families") {
        familiesHTML += "<dir class='lhws-scratchpad-families lhws-scratchpad'>SOT";
        familiesHTML += resultStr;
        familiesHTML += "EOT</dir>";
        scratchpad.innerHTML += familiesHTML
    }
    if (resultType === "houses") {
        housesHTML += "<dir class='lhws-scratchpad-houses lhws-scratchpad'>SOT";
        housesHTML += resultStr;
        housesHTML += "EOT</dir>";
        scratchpad.innerHTML += housesHTML
    }
}

function getFamilies() {
    fetch('js/families.json')
        .then(function(response) { return response.text(); })
        .then(function(result) {
            writeResultToScratchpad("families", result)
        })
        .catch(function(error) {
            console.error('Error loading families:', error)
        })
}

function getHouses() {
    fetch('js/houses.json')
        .then(function(response) { return response.text(); })
        .then(function(result) {
            writeResultToScratchpad("houses", result)
        })
        .catch(function(error) {
            console.error('Error loading houses:', error)
        })
}

function lhwsInitialize() {
    function scratchpadHandler() {
        let scratchpadHouses = document.querySelector(".lhws-scratchpad-houses");
        let scratchpadFamilies = document.querySelector(".lhws-scratchpad-families");
        let housesdone = false;
        let familiesdone = false;
        if (scratchpadHouses !== null && scratchpadHouses.innerHTML.slice(0, 3) === "SOT" && scratchpadHouses.innerHTML.slice(-3) === "EOT") {
            housesdone = true
        }
        if (scratchpadFamilies !== null && scratchpadFamilies.innerHTML.slice(0, 3) === "SOT" && scratchpadFamilies.innerHTML.slice(-3) === "EOT") {
            familiesdone = true
        }
        if (housesdone && familiesdone) {
            observer.disconnect()
        }
    }
    let homepage = document.querySelector(".lhws-home-page-header");
    homepage.innerHTML = assemblePageHeader("The Lago Heights Web Site", "home", "");
    applyHoverCodeToSVGImage();
    let scratchpad = document.querySelectorAll(".lhws-scratchpad");
    scratchpad.innerHTML = "";
    let observer = new MutationObserver(scratchpadHandler);
    observer.observe(scratchpad[0], {
        childList: true,
        subtree: true
    });
    getHouses();
    getFamilies()
}
lhwsInitialize();