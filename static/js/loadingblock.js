class loadingClass extends HTMLElement {
    constructor() {
        super();
        var src = this.getAttribute("src") || null;
        this.removeAttribute("src")
        if (src == null) {
            console.error("Add src tag to loading-block element")
        }
        
        var styles = [
            { position: "fixed", width: "100%", height: "100%", "z-index": 999, left: 0, top: 0, "background-color": "rgb(0, 0, 0)", overflow: "hidden" },
            { width: "12.5vh", height: "12.5vh", position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)" },
            { width: "100%", height: "100%" },
            { width: "100%", height: "100%" },
            { width: "100%", height: "100%" },
            { width: "100%", height: "100%", "text-align": "center", "position": "relative" },
            { width: "100%", height: "100%", display: "inline-block" },
        ]

        $(this).css(styles[0])

        var divtoapp = this;

        for (let i = 1; i < 5; i++) {
            var div = document.createElement("div");
            $(div).css(styles[i])
            if (i == 4) {
                div.classList.add("animate__animated", "animate__rotateIn")
            }
            divtoapp.appendChild(div);
            divtoapp = div

        }

        var img = document.createElement("img")
        img.src = src;
        img.classList.add("animate__animated", "animate__zoomIn", "animate__slow");
        $(img).css(styles[5]);
        divtoapp.appendChild(img);
    }

    attributeChangedCallback(name, oldValue, newValue) {
        var x = this.children[0]
        var a = x.children[0]
        var b = a.children[0]
        a.classList.add("animate__animated", "animate__fadeOutTopLeft")
        b.classList.add("animate__animated", "animate__rotateOut")
        $(this).animate({
            opacity: 0
        }, 1000, function () {
            $(this).remove()
        })
    }

    static get observedAttributes() { return ['loaded']; }
}

customElements.define('loading-block', loadingClass)