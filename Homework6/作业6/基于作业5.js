// 引入drag.js
import drag from './drag.js';


Cesium.Ion.defaultAccessToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiIyMjJjMzI5YS1jZWRkLTQ1YTEtOTIzMy1lNDlmNmQyM2M0YmYiLCJpZCI6MzM2NjksImlhdCI6MTU5OTA1MDM1MH0.Aofdn9ZlfkxQl7W7F-O2XKrz5Ga8hWooRj-CkHuXeEs';

var viewer = new Cesium.Viewer('cesiumContainer', {
    baseLayerPicker: false,
    timeline: false,
    homeButton: false,
    fullscreenButton: false,
    infoBox: false,
    sceneModePicker: false,
    navigationInstructionsInitiallyVisible: false,
    navigationHelpButton: false,
    geocoder: false,
    animation: false,
    selectionIndicator: false

});


// 隐藏CreditsDisplay
viewer._cesiumWidget._creditContainer.style.display = "none";
//添加基础的拖动函数
viewer.extend(Cesium.viewerDragDropMixin);
//添加报错提示
viewer.dropError.addEventListener(function (dropHandler, name, error) {
    console.log(error);
    window.alert(error);
});

// 获取所需的DOM元素
var layerManage = document.getElementById('layerManage');
var addData = document.getElementById('addData');
var addDataBtn = document.getElementById('addDataBtn');
var layerList = document.getElementById('layerList');
var menu = document.getElementById('menu');
var removeLayer = document.getElementById('removeLayer');
var SignalLayer = document.getElementById('SignalLayer');
var layers = [];  // 图层数组
var currentLayer = null;  // 右击图层列表时所选的图层
var layer;
// 给图层管理工具添加拖拽效果
drag(layerManage);
drag(addData);

// 添加数据
addDataBtn.onclick = function () {
    var layerSelect = document.getElementById('layerSelect');

    // 判断是否已添加该图层
    for (let layerObj of layers) {
        if (layerObj.name === layerSelect.value) {
            alert('该图层已存在，请不要重复添加');
            return;
        }
    }

    // 根据用户所选生成provider和layerObj
    switch (layerSelect.value) {
        case '中国地图':
            //添加geojson格式地理数据（由shp格式文件转换得来）
            layer = Cesium.GeoJsonDataSource.load('China.json',{ stroke: Cesium.Color.BLACK });
            layer.then(function (dataSource) {
                viewer.dataSources.add(dataSource);
                var entities = dataSource.entities.values;
                var colorHash = {};
                for (var i = 0; i < entities.length; i++) {
                    var entity = entities[i];
                    var name = entity.name;
                    var color = colorHash[name];
                    if (!color) {
                        color = Cesium.Color.fromRandom({
                            alpha: 1.0
                        });
                        colorHash[name] = color;
                    }
                    entity.polygon.material = color;
                    entity.polygon.outline = true;
                    entity.polygon.extrudedHeight = 5000.0;
                }
            });
            viewer.flyTo(layer);
            var layerObj = {
                id: '001',
                name: '中国地图',
                show: true
            }
            break;
        case '全球夜间灯光':
            layer = viewer.imageryLayers.addImageryProvider(
                new Cesium.IonImageryProvider({ assetId: 3812 })
            );
            var layerObj = {
                id: '002',
                name: '全球夜间灯光',
                show: true
            }
            break;
        case 'Google地图':
            layer = viewer.imageryLayers.addImageryProvider(new Cesium.UrlTemplateImageryProvider({
                url: "http://webst02.is.autonavi.com/appmaptile?x={x}&y={y}&z={z}&lang=zh_cn&size=1&scale=1&style=8",
                layer: "tdtAnnoLayer",
                style: "default",
                format: "image/jpeg",
                tileMatrixSetID: "GoogleMapsCompatible"
            }));
            var layerObj = {
                id: '003',
                name: 'Google地图',
                show: true
            }
            break;
        case 'chla':
            layer = viewer.dataSources.add(Cesium.GeoJsonDataSource.load("chla.json"));
            var layerObj = {
                id: '004',
                name: 'chla',
                show: true
            }
            break;
        case 'wood tower':
            var scene = viewer.scene;
            var modelMatrix = Cesium.Transforms.eastNorthUpToFixedFrame(
                Cesium.Cartesian3.fromDegrees(121.84431,29.89889, 6.0));        //gltf数据加载位置
            layer = scene.primitives.add(Cesium.Model.fromGltf({
                url: "Wood_Tower.glb",          
                modelMatrix: modelMatrix,
                scale: 3.0     //放大倍数
            }));
            viewer.camera.flyTo({
                destination: Cesium.Cartesian3.fromDegrees(121.84431, 29.89889, 6000.0)     //相机飞入点
            });
            var layerObj = {
                id: '005',
                name: 'wood tower',
                show: true
            }
            break;
        case '黄东海温盐深':
            layer = viewer.dataSources.add(Cesium.GeoJsonDataSource.load("huangdonghai.json"));
            var layerObj = {
                id: '006',
                name: '黄东海温盐深',
                show: true
            }
            break;
        case 'OSMBuildings':
            layer = viewer.scene.primitives.add(
                new Cesium.Cesium3DTileset({
                    url: Cesium.IonResource.fromAssetId(96188),
                })
            );
            var layerObj = {
                id: '007',
                name: 'OSMBuildings',
                show: true
            }
            break;
        default: break;
    }

    // 使用li创建一个图层列表元素，并设置li的文字和右击事件
    var layerItem = document.createElement('li');
    layerItem.innerHTML = layerObj.name;
    layerItem.oncontextmenu = function (e) {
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

        currentLayer = layerObj;
        SignalLayer.innerHTML = "符号化";
        // 阻止浏览器默认右键菜单出现
        return false;
    }

    // layers数组中添加图层项
    layerObj.layer = layer;
    layerObj.layerItem = layerItem;
    layers.push(layerObj);

    // 将图层列表元素添加到图层列表中
    layerList.appendChild(layerItem);
}

// 点击文档后菜单隐藏
document.onclick = function () {
    menu.style.display = 'none';
}

// 删除图层
removeLayer.onclick = function () {
    switch (currentLayer.name) {
        case "中国地图":
            var dataSources = viewer.dataSources;
            for (var i = 0; i < viewer.dataSources.length; i++) {
                if (viewer.dataSources.get(i).name.indexOf("Ch") != -1) {
                    viewer.dataSources.remove(viewer.dataSources.get(i));
                    i--;
                }
            }
            break;
        case "chla":
            var dataSources = viewer.dataSources;
            for (var i = 0; i < viewer.dataSources.length; i++) {
                if (viewer.dataSources.get(i).name.indexOf("ch") != -1) {
                    viewer.dataSources.remove(viewer.dataSources.get(i));
                    i--;
                }
            }
            break;
        case "黄东海温盐深":
            var dataSources = viewer.dataSources;
            for (var i = 0; i < viewer.dataSources.length; i++) {
                if (viewer.dataSources.get(i).name.indexOf("hu") != -1) {
                    viewer.dataSources.remove(viewer.dataSources.get(i));
                    i--;
                }
            }
            break;
        case "全球夜间灯光":
        case "Google地图":
            viewer.imageryLayers.remove(currentLayer.layer);
            break;
        case "OSMBuildings":
            viewer.scene.primitives.remove(currentLayer.layer);
            break;
    }
    layerList.removeChild(currentLayer.layerItem);
    layers.splice(layers.indexOf(currentLayer), 1);
}

// 图层符号化
SignalLayer.onclick = function () {
    switch (currentLayer.name) {
        case ("中国地图"):
            document.getElementById("SignalSelect").disabled = true;
            document.getElementById("colorinput").disabled = false;
            document.getElementById("pointpixel").disabled = true;
            var face = document.getElementById("SignalLayerFace");
            face.style.display = "block";
            break;
        case ("chla"):
        case ("黄东海温盐深"):
            document.getElementById("SignalSelect").disabled = false;
            document.getElementById("colorinput").disabled = true;
            document.getElementById("pointpixel").disabled = false;
            var face = document.getElementById("SignalLayerFace");
            face.style.display = "block";
            break;
        case ("OSMBuildings"):
            document.getElementById("SignalSelect").disabled = true;
            document.getElementById("colorinput").disabled = false;
            document.getElementById("pointpixel").disabled = true;
            var face = document.getElementById("SignalLayerFace");
            face.style.display = "block";
            break;
        default:
            alert("此图层不支持符号化功能");
    }
}

SignalButton.onclick=function() {
    var face = document.getElementById("SignalLayerFace");
    var colour = document.getElementById("colorinput").value;
    var pointpx = document.getElementById("pointpixel").value;
    switch (currentLayer.name) {
        case ("中国地图"):
            currentLayer.layer.then(function (dataSource) {
                var entities = dataSource.entities.values;
                for (var i = 0; i < entities.length; i++) {
                    var entity = entities[i];
                    entity.polygon.material = Cesium.Color.fromCssColorString(colour);
                    entity.polygon.outline = true;
                    entity.polygon.extrudedHeight = 5000.0;
                }
            });
            break;
        case ("chla"):
        case ("黄东海温盐深"):
            var myselect = window.document.getElementById("SignalSelect");
            var index = myselect.selectedIndex;
            switch (myselect.options[index].text) {
                case ("三角形"):
                    currentLayer.layer.then(function (dataSource) {
                        var entities = dataSource.entities.values;
                        for (var i = 0; i < entities.length; i++) {
                            var entity = entities[i];
                            entity.billboard.image = "三角形_64.png";
                            if (pointpx!="") {
                                entity.billboard.width = pointpx;
                                entity.billboard.height = pointpx;
                            }
                        }
                    });
                    break;
                case ("五边形"):
                    currentLayer.layer.then(function (dataSource) {
                        var entities = dataSource.entities.values;
                        for (var i = 0; i < entities.length; i++) {
                            var entity = entities[i];
                            entity.billboard.image = "五边形_64.png";
                            if (pointpx != "") {
                                entity.billboard.width = pointpx;
                                entity.billboard.height = pointpx;
                            }
                        }
                    });
                    break;
                case ("五角星"):
                    currentLayer.layer.then(function (dataSource) {
                        var entities = dataSource.entities.values;
                        for (var i = 0; i < entities.length; i++) {
                            var entity = entities[i];
                            entity.billboard.image = "五角星_64.png";
                            if (pointpx != "") {
                                entity.billboard.width = pointpx;
                                entity.billboard.height = pointpx;
                            }
                        }
                    });
                    break;
                case ("圆环"):
                    currentLayer.layer.then(function (dataSource) {
                        var entities = dataSource.entities.values;
                        for (var i = 0; i < entities.length; i++) {
                            var entity = entities[i];
                            entity.billboard.image = "圆环_64.png";
                            if (pointpx != "") {
                                entity.billboard.width = pointpx;
                                entity.billboard.height = pointpx;
                            }
                        }
                    });
                    break;
                case ("圆心"):
                    currentLayer.layer.then(function (dataSource) {
                        var entities = dataSource.entities.values;
                        for (var i = 0; i < entities.length; i++) {
                            var entity = entities[i];
                            entity.billboard.image = "圆心_64.png";
                            if (pointpx != "") {
                                entity.billboard.width = pointpx;
                                entity.billboard.height = pointpx;
                            }
                        }
                    });
                    break;
                case ("圆形"):
                    currentLayer.layer.then(function (dataSource) {
                        var entities = dataSource.entities.values;
                        for (var i = 0; i < entities.length; i++) {
                            var entity = entities[i];
                            entity.billboard.image = "圆形_64.png";
                            if (pointpx != "") {
                                entity.billboard.width = pointpx;
                                entity.billboard.height = pointpx;
                            }
                        }
                    });
                    break;
                case ("正方形"):
                    currentLayer.layer.then(function (dataSource) {
                        var entities = dataSource.entities.values;
                        for (var i = 0; i < entities.length; i++) {
                            var entity = entities[i];
                            entity.billboard.image = "正方形_64.png";
                            if (pointpx != "") {
                                entity.billboard.width = pointpx;
                                entity.billboard.height = pointpx;
                            }
                        }
                    });
                    break;
                case ('倒三角'):
                    currentLayer.layer.then(function (dataSource) {
                        var entities = dataSource.entities.values;
                        for (var i = 0; i < entities.length; i++) {
                            var entity = entities[i];
                            entity.billboard.image = "jxs.jpg";
                            if (pointpx != "") {
                                entity.billboard.width = pointpx;
                                entity.billboard.height = pointpx;
                            }
                        }
                    });
                    break;
            }
            break;
        case ("OSMBuildings"):
            currentLayer.layer.style = new Cesium.Cesium3DTileStyle({
                color: {
                    conditions: [
                        ["true", "color('#000000')"],
                    ],
                },
            });
        default: break;
    }
    face.style.display = "none";
}