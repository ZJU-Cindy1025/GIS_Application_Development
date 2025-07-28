/*图层操作函数*/
//多函数时图层必须定义为全局变量
var lights;
var GoogleMapLayer;
var OSMBuildings;
//选择图层
function ChooseLayers() {
    var myselect = window.document.getElementById("selection");
    var index = myselect.selectedIndex;
    switch (myselect.options[index].text) {
        case ("Lights"):
            {
                lights = viewer.imageryLayers.addImageryProvider(
                    new Cesium.IonImageryProvider({ assetId: 3812 })
                );
                var disp = document.getElementById("lights");
                disp.style.display = "block";
                break;
            }
        case ("Google Map"):
            {
                GoogleMapLayer = viewer.imageryLayers.addImageryProvider(new Cesium.UrlTemplateImageryProvider({
                    url: "http://webst02.is.autonavi.com/appmaptile?x={x}&y={y}&z={z}&lang=zh_cn&size=1&scale=1&style=8",
                    layer: "tdtAnnoLayer",
                    style: "default",
                    format: "image/jpeg",
                    tileMatrixSetID: "GoogleMapsCompatible"
                }));
                var disp = document.getElementById("googlemaps");
                disp.style.display = "block";
                break;
            }
        case ("OSM Buildings"):
            {
                 OSMBuildings = viewer.scene.primitives.add(
                    new Cesium.Cesium3DTileset({
                        url: Cesium.IonResource.fromAssetId(96188),
                    })
                );
                var disp = document.getElementById("3dbuildings");
                disp.style.display = "block";
                break;
            }
    }
}
//移除图层
function lightsdisclear() {
    viewer.imageryLayers.remove(lights);
    var disp = document.getElementById("lights");
    disp.style.display = "none";
}
function googledisclear() {
    viewer.imageryLayers.remove(GoogleMapLayer);
    var disp = document.getElementById("googlemaps");
    disp.style.display = "none";
}
function buildingdisclear() {
    viewer.scene.primitives.remove(OSMBuildings);
    var disp = document.getElementById("3dbuildings");
    disp.style.display = "none";
}
//隐藏图层
function lightsdistrange() {
    if (lights.show == true) {
        lights.show = false;
        var btn = document.getElementById("lightsdiscontrol1");
        btn.innerHTML = "显示图层";
    } else {
        lights.show = true;
        var btn = document.getElementById("lightsdiscontrol1");
        btn.innerHTML = "隐藏图层";
    }
}
function googledistrange(){
    if (GoogleMapLayer.show == true) {
        GoogleMapLayer.show = false;
        var btn = document.getElementById("googlediscontrol1");
        btn.innerHTML = "显示图层";
    } else {
        GoogleMapLayer.show = true;
        var btn = document.getElementById("googlediscontrol1");
        btn.innerHTML = "隐藏图层";
    }
}
function buildingdistrange() {
    if (OSMBuildings.show == true) {
        OSMBuildings.show = false;
        var btn = document.getElementById("3ddiscontrol1");
        btn.innerHTML = "显示图层";
    } else {
        OSMBuildings.show = true;
        var btn = document.getElementById("3ddiscontrol1");
        btn.innerHTML = "隐藏图层";
    }
}
/*右键菜单功能函数*/
function deleteall() {
    lightsdisclear();
    googledisclear();
    buildingdisclear();
}
function hideall() {
    lights.show = false;
    var btn1 = document.getElementById("lightsdiscontrol1");
    btn1.innerHTML = "显示图层";
    GoogleMapLayer.show = false;
    var btn2 = document.getElementById("googlediscontrol1");
    btn2.innerHTML = "显示图层";
    OSMBuildings.show = false;
    var btn3 = document.getElementById("3ddiscontrol1");
    btn3.innerHTML = "显示图层";
}
function showall() {
    lights.show = true;
    var btn1 = document.getElementById("lightsdiscontrol1");
    btn1.innerHTML = "隐藏图层";
    GoogleMapLayer.show = true;
    var btn2 = document.getElementById("googlediscontrol1");
    btn2.innerHTML = "隐藏图层";
    OSMBuildings.show = true;
    var btn3 = document.getElementById("3ddiscontrol1");
    btn3.innerHTML = "隐藏图层";
}