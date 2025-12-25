class SocialIcon extends HTMLElement {
    constructor() {
        super();
        var img = this.getAttribute("img") || null;
        var height = this.getAttribute("height") || null;
        var width = this.getAttribute("width") || null;
        var link = this.getAttribute("link") || null;
        this.removeAttribute("img");
        this.removeAttribute("link");
        if (img == null) {
            console.error("Add img tag to social-icon element")
        }
        if (link == null) {
            console.error("Add link tag to social-icon element")
        }
        if (width == null) {
            console.error("Add width tag to social-icon element")
        }
        if (height == null) {
            console.error("Add height tag to social-icon element")
        }
        $(this).css({
            display: "block",
            backgroundImage: `url('${img}')`,
            width: width,
            height: height,
            backgroundSize: "contain",
            backgroundRepeat: "no-repeat",
            backgroundPosition: "center",
            float: "left"
        })
        var target = "_blank"
        if (link.startsWith("javascript:")) {
            target = "_self"
        }
        $(this).on("click", function() {window.open(link, target)})
    }
}

customElements.define("social-icon", SocialIcon);