/*面板的显示，隐藏和拖动*/
function display() {  //打开关闭数据输入面板
    var inputface = document.getElementById("whole1");
    var button = document.getElementById("display");
    if (inputface.style.display == "none") {
        inputface.style.display = "block";
        button.innerHTML = "关闭数据输入面板";
    } else {
        inputface.style.display = "none";
        button.innerHTML = "显示数据输入面板";
    }
}
/*以下为拖动函数*/
function divBlock_event_mousedown_whole1(e) {
    var e, obj, temp;
    obj = document.getElementById("whole1");
    e = window.event ? window.event : e;
    obj.startX = e.clientX - obj.offsetLeft;
    obj.startY = e.clientY - obj.offsetTop;
    document.onmousemove = document_event_mousemove_whole1;
    temp = document.attachEvent ? document.attachEvent("onmouseup", document_event_mouseup_whole1) : document.addEventListener("mouseup", document_event_mouseup_whole1, "");
}
function document_event_mousemove_whole1(e) {
    var e, obj;
    obj = document.getElementById("whole1");
    e = window.event ? window.event : e;
    with (obj.style) {
        position = "absolute";
        left = e.clientX - obj.startX + "px";
        top = e.clientY - obj.startY + "px";
    }
}
function document_event_mouseup_whole1(e) {
    var temp; document.onmousemove = "";
    temp = document.detachEvent ? document.detachEvent("onmouseup", document_event_mouseup_whole1) : document.removeEventListener("mouseup", document_event_mouseup_whole1, "");
}

function divBlock_event_mousedown_whole2(e) {
    var e, obj, temp;
    obj = document.getElementById("whole2");
    e = window.event ? window.event : e;
    obj.startX = e.clientX - obj.offsetLeft;
    obj.startY = e.clientY - obj.offsetTop;
    document.onmousemove = document_event_mousemove_whole2;
    temp = document.attachEvent ? document.attachEvent("onmouseup", document_event_mouseup_whole2) : document.addEventListener("mouseup", document_event_mouseup_whole2, "");
}
function document_event_mousemove_whole2(e) {
    var e, obj;
    obj = document.getElementById("whole2");
    e = window.event ? window.event : e;
    with (obj.style) {
        position = "absolute";
        left = e.clientX - obj.startX + "px";
        top = e.clientY - obj.startY + "px";
    }
}
function document_event_mouseup_whole2(e) {
    var temp; document.onmousemove = "";
    temp = document.detachEvent ? document.detachEvent("onmouseup", document_event_mouseup_whole2) : document.removeEventListener("mouseup", document_event_mouseup_whole2, "");
}
/*右键菜单函数*/
window.onload = function () {
    var menu = document.getElementById("menu");
    document.body.oncontextmenu = function (e) { // 自定义body元素的鼠标事件处理函数
        var e = e || window.event;
        e.preventDefault(); //阻止系统右键菜单 
        // 显示自定义的菜单调整位置
        let scrollTop =
            document.documentElement.scrollTop || document.body.scrollTop;// 获取垂直滚动条位置
        let scrollLeft =
            document.documentElement.scrollLeft || document.body.scrollLeft;// 获取水平滚动条位置
        menu.style.display = 'block';
        menu.style.left = e.clientX + scrollLeft +'px';
        menu.style.top = e.clientY + scrollTop + 'px' -80;
    }
// 鼠标点击其他位置时隐藏菜单
    document.onclick = function () {
        menu.style.display = 'none';
    }
}
