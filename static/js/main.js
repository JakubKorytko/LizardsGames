$(document).ready(function () {
    resizeBlocks();
    setTimeout(function () {
        document.getElementById("loadingb").setAttribute("loaded", "")
    }, 500)
});

function resizeBlocks() {
    if (window.innerWidth <= 800 && (window.innerHeight > window.innerWidth)) {
        $("#title").fitText(1.5)
    } else {
        $("#title").fitText(3)
    }

    var cw = $(".game").width();
    $(".game").css({ 'height': cw + "px" })

    var cw2 = $("social-icon").height();
    $("social-icon").css({ 'width': cw2 + "px" })
}

$(window).on("resize orientationchange", function () {
    resizeBlocks()
    setTimeout(function() {resizeBlocks()}, 50)
})

function email() {
    var size = '30%';
    if (window.innerWidth<=800) {
        size = '50%';
    }
    $.confirm({
        closeIcon: true,
        boxWidth: size,
        useBootstrap: false,
        title: 'Email',
        content: contactEmail,
        buttons: {
            copy: {
                text: "Copy to clipboard",
                action: function () {
                copyText(contactEmail)
                $.alert({
                    boxWidth: size,
                    useBootstrap: false,
                    title: 'Copied!',
                    content: '',
                });
            }},
            send: {
                text: "Send email",
                btnClass: 'btn-blue',
                action: function () {
                    window.open("mailto:"+contactEmail);
                }
            }
        }
    });
}

function copyText(txt) {
    var rnd = String(Math.floor((Math.random()*(10**7)))).repeat(3);
    var btn = document.createElement("button");
    btn.setAttribute("data-clipboard-text", txt)
    btn.setAttribute("class", "btn_"+rnd)
    btn.style.display="none";
    document.body.appendChild(btn);
    new ClipboardJS('.btn_'+rnd);
    btn.click();
    btn.remove();
}