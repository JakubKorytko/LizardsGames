class FlyingLizards extends HTMLElement {
    constructor() {
        super();
        $(this).attr("id", "flying-lizards")
        $(this).css({
            display: "block",
            position:"fixed",
            width: "100%",
            height: "100%",
            backgroundColor: "#000000",
            top:"0",
            left:"0",
            margin: "0",
            padding:"0",
            backgroundImage: "url('')",
            backgroundRepeat: "no-repeat",
            backgroundSize: "cover",
            zIndex: "-10",
            opacity: "1",
            backgroundPosition: "50% 50%",
        })
    }
}

customElements.define("flying-lizards", FlyingLizards);