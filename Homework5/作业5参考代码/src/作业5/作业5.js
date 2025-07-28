// 引入drag.js
import drag from '../api/drag.js';

// 设置token
Cesium.Ion.defaultAccessToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiIzNjBmODRmOS0xMjk5LTQ4MjQtODNiZS1iOWI3MmJiY2E2N2MiLCJpZCI6ODcyNDgsImlhdCI6MTY3NzY3MjAwNX0.-_xech_YRuCWoECfcWfreN0qFyC0SH8mCMwK1XrBcMc';

//创建Cesium三维窗口
var viewer = new Cesium.Viewer('cesiumContainer', {
  animation: false,
  baseLayerPicker: false,
  fullscreenButton: false,
  geocoder: false,
  homeButton: false,
  sceneModePicker: false,
  timeline: false,
  navigationHelpButton: false,
  infoBox: false,
  selectionIndicator: false
});
// 隐藏CreditsDisplay
viewer._cesiumWidget._creditContainer.style.display = "none";

// 使用CesiumTerrainProvider向三维球上添加官网申请的地形数据，并开启光照和水面效果
var terrainProvider = new Cesium.CesiumTerrainProvider({
  url: Cesium.IonResource.fromAssetId(1),
  requestWaterMask: true, // 请求水体效果所需要的海岸线数据
  requestVertexNormals: true, // 请求地形照明数据
});
viewer.terrainProvider = terrainProvider;

viewer.scene.primitives.add(
    new Cesium.Cesium3DTileset({
        url: Cesium.IonResource.fromAssetId(75343),
    })
);





// 获取所需的DOM元素
var layerManage = document.getElementById('layerManage');
var addData = document.getElementById('addData');
var addDataBtn = document.getElementById('addDataBtn');
var layerList = document.getElementById('layerList');
var layers = [];  // 图层数组

// 给图层管理工具添加拖拽效果
drag(layerManage);
drag(addData);

// 添加数据
addDataBtn.onclick = function () {
  var provider;
  var layerSelect = document.getElementById('layerSelect');

  // 判断是否已添加该图层
  for (let layerObj of layers) {
    if (layerObj.name === layerSelect.value) {
      alert('该图层已存在，请不要重复添加');
      return
    }
  }

  // 根据用户所选生成provider和layerObj
  switch (layerSelect.value) {
    case '杭州影像':
      provider = new Cesium.WebMapServiceImageryProvider({
        url: 'http://localhost:8080/geoserver/test0314/wms',
        layers: 'test0314:hangzhou_img',
        parameters: {
          service: 'WMS',
          format: 'image/png',
          transparent: true,
        }
      });
      var layerObj = {
        id: '001',
        name: '杭州影像',
        show: true
      }
      break;
    case '全球夜间灯光':
      provider = new Cesium.IonImageryProvider({ assetId: 3812 });
      var layerObj = {
        id: '002',
        name: '全球夜间灯光',
        show: true
      }
      break;
    case 'ArcGIS在线地图':
      provider = new Cesium.ArcGisMapServerImageryProvider({
        url: 'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer'
      });
      var layerObj = {
        id: '003',
        name: 'ArcGIS在线地图',
        show: true
      }
      break;
    default:
      break;
  }

  // 添加图层到球上
  viewer.imageryLayers.addImageryProvider(provider);

  // layers数组中添加图层项
  layers.push(layerObj);

  var layerItem = document.createElement('li');
  layerItem.innerHTML = layerObj.name;
  layerList.appendChild(layerItem);
}
