var style = document.createElement('style');

style.innerHTML = `
:root {
    --ggs: 2;
}

.gg-play-button {
    box-sizing: border-box;
    position: relative;
    display: block;
    transform: scale(var(--ggs, 1));
    width: 22px;
    height: 22px;
}

.gg-play-button::before {
    content: "";
    display: block;
    box-sizing: border-box;
    position: absolute;
    width: 0;
    height: 10px;
    border-top: 5px solid transparent;
    border-bottom: 5px solid transparent;
    border-left: 6px solid;
    top: 6px;
    left: 9px
}
@font-face {
    font-family: pixelFont;
    src: url(PressStart2P-Regular.ttf);
}
`;

document.head.appendChild(style);

class gameDiv extends HTMLElement {
    constructor() {
        super();
        var width = this.getAttribute("width") || null;
        var disabled = false
        var tba = false;
        if ($(this).attr("tba") != undefined) {
            tba = true;
        }
        if ($(this).attr("disabled") != undefined) {
            disabled = true;
        }
        var text = this.innerText || null;
        var height = this.getAttribute("height") || null;
        var image = this.getAttribute("img") || null;
        var link = this.getAttribute("link") || null;
        var title = this.getAttribute("title") || null;
        // var playCount = this.getAttribute("playCount") || null;
        var price = this.getAttribute("price") || null;
        this.removeAttribute("src");
        this.removeAttribute("disabled");
        this.removeAttribute("img");
        this.removeAttribute("height");
        this.removeAttribute("width");
        this.removeAttribute("title");
        this.removeAttribute("price");
        // this.removeAttribute("playCount");
        this.removeAttribute("link");
        this.innerHTML = "";
        if (width == null) {
            console.error("Add width tag to game-div element")
        }
        if (height == null) {
            console.error("Add height tag to game-div element")
        }
        if (image == null) {
            console.error("Add img tag to game-div element")
        }
        if (link == null) {
            console.error("Add link tag to game-div element")
        }
        if (title == null) {
            console.error("Add title tag to game-div element")
        }
        if (text == null) {
            console.error("Add game description inside game-div element")
        }
        if (price == null) {
            console.error("Add price tag to game-div element")
        }
        // if (playCount == null) {
        //     console.error("Add playCount description inside game-div element")
        // }

        $(this).css({
            fontFamily: "pixelFont",
            width: width,
            height: height,
            display: "block",
            position: "relative",
            borderRadius: "10%",
            overflow: "hidden"
        })

        if (width.search("%") != -1) {
            let perc = width.split("%")[0] / 100;
            let parentw = $(this.parentNode).css("width").split("px")[0];
            width = parentw * perc + "px"
        }

        if (height.search("%") != -1) {
            let perc = height.split("%")[0] / 100;
            let parenth = $(this.parentNode).css("height").split("px")[0];
            height = parenth * perc + "px"
        }

        if (width.search("px") == -1) {
            width = width + "px";
        }

        if (height.search("px") == -1) {
            height = height + "px";
        }

        var img = document.createElement("div");
        var div = document.createElement("div");

        $(img).css({
            width: "100%",
            height: "60%",
            position: "relative",
            display: "block",
            // backgroundColor: "white",
            backgroundImage: "url(" + image + ")",
            backgroundSize: "cover",
            backgroundRepeat: "no-repeat",
            backgroundPosition: "center"
        })

        $(div).css({
            width: "100%",
            height: "40%",
        })

        var title_div = document.createElement("div");
        var info_div = document.createElement("div");
        var br = document.createElement("br");
        var desc_div = document.createElement("div");
        var play_a = document.createElement("a");
        var disabled_div = document.createElement("div")
        var disabled_div_overline = document.createElement("div")
        var icon = document.createElement("i");
        // var playCount_div = document.createElement("span");
        var price_div = document.createElement("span");
        icon.setAttribute("class", "gg-play-button")

        $(info_div).css({
            position: "absolute",
            left: "10px",
            top: "10px",
            opacity: "0.7",
            width: "40%",
            whiteSpace: "nowrap",
            height: "15%",
            textAlign: "center",
            backgroundColor: "black",
            color: "white",
            padding: "15px",
            paddingLeft: "15px",
            paddingTop: "15px",
            borderRadius: " 200000px",
            display: "flex",
            justifyContent: "center",
            alignItems: "center"
        })

        // $(playCount_div).css({
        //     display: "inline-block"
        // })

        $(price_div).css({
            display: "inline-block",
            // marginTop: "10px"
        })

        $(title_div).css({
            textAlign: "center",
            fontWeight: "bold",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: "#262626",
            color: "white",
            height: "30%"
        })

        $(desc_div).css({
            textAlign: "center",
            fontWeight: "bold",
            display: "block",
            width: "90%",
            padding: "0 5%",
            lineHeight: "150%",
            backgroundColor: "#323232",
            color: "white",
            paddingTop: "2%",
            height: "45%"
        })

        $(play_a).css({
            textAlign: "center",
            fontWeight: "bold",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: "#165320",
            color: "white",
            height: "21%",
            textDecoration: "none"
        })

        $(disabled_div).css({
            width: "100%",
            position: "absolute",
            height: "100%",
            zIndex: "4",
            opacity: "1"
        })
        $(disabled_div_overline).css({
            width: "100%",
            height: "15%",
            zIndex: "5",
            top: "50%",
            position: "absolute",
            transform: "translate(0, -50%)",
            backgroundColor: "gray",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            opacity: "1"
        })

        if (disabled == true || tba == true) {
            this.appendChild(disabled_div)
        } else {
            play_a.setAttribute("href", link)
        }
        play_a.setAttribute("target", "_blank")
        play_a.appendChild(icon);
        title_div.innerText = title;
        desc_div.innerText = text;
        price_div.innerText = price
        // playCount_div.innerText = "Views: " + playCount
        
        if (tba == true) {
            disabled_div_overline.innerHTML = "<span>Game not published yet</span>"
        }
        
        if (disabled == true) {
            disabled_div_overline.innerHTML = "<span>Game disabled</span>"
        }

        if (disabled == true || tba == true) {
            $(play_a).css({
                backgroundColor: "rgb(50, 50, 50)"
            })
            play_a.innerHTML = ""
        }

        disabled_div.appendChild(disabled_div_overline);
        // info_div.appendChild(playCount_div);
        // info_div.appendChild(br);
        info_div.appendChild(price_div);
        if (tba == true) {
            info_div.innerHTML="<span style='display: inline-block'>TBA</span>"
            $(info_div).css({
                display: "flex",
                justifyContent: "center",
                alignItems: "center"
            })
        }
        img.appendChild(info_div);
        div.appendChild(title_div);
        div.appendChild(desc_div);
        div.appendChild(play_a);

        this.appendChild(img);
        this.appendChild(div);
        $(title_div).fitText(2);
        $(disabled_div).fitText(2);
        $(info_div).fitText(1.07);
        $(desc_div).fitText(2.8);
        $(play_a).fitText(2);
    }

    // static get observedAttributes() { return ['playCount']; }

    attributeChangedCallback(name, oldValue, newValue) {
        console.log(name);
        console.log(newValue);
    }
}

customElements.define('game-div', gameDiv)