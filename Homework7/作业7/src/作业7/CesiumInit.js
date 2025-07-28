/*初始化Cesium*/

//注册账号，使用一个token，可以去除下面的商标信息
Cesium.Ion.defaultAccessToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJiZDNjMzJjNy1mMjEzLTRmMDYtYmNhMi0yMGM5MTExNzJjZjciLCJpZCI6ODcyNDgsImlhdCI6MTY0ODQzNjI1Nn0.cu07wSWS5p2-regTHnlC7xIYIHCiyRvmFFQxCROCc9A";

//此段代码用于初始化Cesium，并可根据其中的属性更改内容
const viewer = new Cesium.Viewer('cesiumContainer', {
    terrainProvider: new Cesium.CesiumTerrainProvider({
        url: Cesium.IonResource.fromAssetId(1),
        requestWaterMask: true,//水面参数，默认为false且缺省不显示
        requestVertexNormals: true//光照参数，默认为false且缺省不显示
    }),
    //隐藏或显示图层选择器
    baseLayerPicker: false,
    // 使用墨卡托投影
    mapProjection: new Cesium.WebMercatorProjection()
});
//添加基础的拖动函数
viewer.extend(Cesium.viewerDragDropMixin);
//添加报错提示
viewer.dropError.addEventListener(function (dropHandler, name, error) {
    console.log(error);
    window.alert(error);
});
