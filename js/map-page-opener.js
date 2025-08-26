"use strict";

class MapPageOpener {
    #linkedYahooMap = true;
    #linkedGoogleMap = false;

    setToOpenPageToYahooMap() {
        this.#linkedYahooMap = true;
        this.#linkedGoogleMap = false;
    }

    setToOpenPageToGoogleMap() {
        this.#linkedYahooMap = false;
        this.#linkedGoogleMap = true;
    }

    openMapPage(area) {
        if (this.#linkedYahooMap) {
            window.open("https://map.yahoo.co.jp/search?q=" + area);
        } else if (this.#linkedGoogleMap) {
            window.open(`https://www.google.co.jp/maps/place/${area}/`);
        }
    }
}
