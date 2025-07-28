// 获取所需的DOM元素
var labelface = document.getElementById('labelface');
var addlabelname = document.getElementById('labelinput');
var addlabelBtn = document.getElementById('addlabel');
var labelList = document.getElementById('labellist');
var menu = document.getElementById('menu');
var labels = [];  // 书签数组
var currentlabel = null;  // 右击书签列表时所选的书签
var fly = document.getElementById("flyto");
var deletelabel = document.getElementById("delete");
// 添加数据
addlabelBtn.onclick = function () {
    //获取屏幕坐标
    let params = {};
    let extend = viewer.camera.computeViewRectangle();
    if (typeof extend === "undefined") {
        //2D下会可能拾取不到坐标，extend返回undefined,所以做以下转换
        let canvas = viewer.scene.canvas;
        let upperLeft = new Cesium.Cartesian2(0, 0); //canvas左上角坐标转2d坐标
        let lowerRight = new Cesium.Cartesian2(canvas.clientWidth, canvas.clientHeight); //canvas右下角坐标转2d坐标
        let ellipsoid = viewer.scene.globe.ellipsoid;
        let upperLeft3 = viewer.camera.pickEllipsoid(upperLeft, ellipsoid); //2D转3D世界坐标
        let lowerRight3 = viewer.camera.pickEllipsoid(lowerRight, ellipsoid); //2D转3D世界坐标
        let upperLeftCartographic = viewer.scene.globe.ellipsoid.cartesianToCartographic(upperLeft3); //3D世界坐标转弧度
        let lowerRightCartographic = viewer.scene.globe.ellipsoid.cartesianToCartographic(lowerRight3); //3D世界坐标转弧度
        let minx = Cesium.Math.toDegrees(upperLeftCartographic.longitude); //弧度转经纬度
        let maxx = Cesium.Math.toDegrees(lowerRightCartographic.longitude); //弧度转经纬度
        let miny = Cesium.Math.toDegrees(lowerRightCartographic.latitude); //弧度转经纬度
        let maxy = Cesium.Math.toDegrees(upperLeftCartographic.latitude); //弧度转经纬度

        params.minx = minx;
        params.maxx = maxx;
        params.miny = miny;
        params.maxy = maxy;
    } else {
        //正常的3D获取方式
        params.maxx = Cesium.Math.toDegrees(extend.east);
        params.maxy = Cesium.Math.toDegrees(extend.north);

        params.minx = Cesium.Math.toDegrees(extend.west);
        params.miny = Cesium.Math.toDegrees(extend.south);
    }
    //创建对象，包含名称和东南西北坐标
    var labelObj = {
        name: addlabelname.value,
        east: params.maxx,
        north: params.maxy,
        west: params.minx,
        south: params.miny
    }
    // 使用li创建一个列表元素，并设置li的文字和右击事件
    var labelItem = document.createElement('li');
    labelItem.innerHTML = labelObj.name;
    labelObj.labelItem = labelItem;
    labels.push(labelObj);
    // 将列表元素添加到列表中
    labelList.appendChild(labelItem);
    labelItem.oncontextmenu = function (e) {
        var menuWidth = 96; // 菜单面板宽度，暂时写死
        var menuHeight = 70; // 菜单面板高度，暂时写死
        var docWidth = document.documentElement.clientWidth;  // 文档可视宽度
        var docHeight = document.documentElement.clientHeight;  // 文档可视宽度

        // 设置菜单出现的位置
        if (e.clientX + menuWidth < docWidth) {
            menu.style.left = e.clientX + 'px';
        } else {
            menu.style.left = e.clientX - menuWidth + 'px';
        }
        if (e.clientY + menuHeight < docHeight) {
            menu.style.top = e.clientY + 'px';
        } else {
            menu.style.top = e.clientY - menuHeight + 'px';
        }
        menu.style.display = 'block';
        currentlabel = labelObj;
        // 阻止浏览器默认右键菜单出现
        return false;
    }
}
// 点击文档后菜单隐藏
document.onclick = function () {
    menu.style.display = 'none';
}
//转到对应书签所在位置
fly.onclick = function () {
    var rectangle = new Cesium.Rectangle.fromDegrees(currentlabel.west, currentlabel.south, currentlabel.east, currentlabel.north);
    viewer.camera.flyTo({
        destination: rectangle
    });
}
//删除书签
deletelabel.onclick = function () {
    labelList.removeChild(currentlabel.labelItem);
    labels.splice(labels.indexOf(currentlabel), 1);
}