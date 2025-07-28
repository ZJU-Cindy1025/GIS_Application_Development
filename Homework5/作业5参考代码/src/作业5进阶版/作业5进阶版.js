// 引入drag.js
import drag from '../api/drag.js';

// 设置token
Cesium.Ion.defaultAccessToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJlMDgxMjVlMC1mMGFjLTQyMmItOGQ0OS04NWRlMWFjNjkzNzEiLCJpZCI6MzY3MjQsImlhdCI6MTYwMzk2MTAyNX0.K7hSLCivc8B80iwGQJwm3L9qjBbwGhBq0YhS77YXN7I';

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

// 获取所需的DOM元素
var layerManage = document.getElementById('layerManage');
var addData = document.getElementById('addData');
var addDataBtn = document.getElementById('addDataBtn');
var layerList = document.getElementById('layerList');
var menu = document.getElementById('menu');
var removeLayer = document.getElementById('removeLayer');
var switchLayerShow = document.getElementById('switchLayerShow');
var layers = [];  // 图层数组
var currentLayer = null;  // 右击图层列表时所选的图层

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
      return;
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
  var layer = viewer.imageryLayers.addImageryProvider(provider);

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
    if (currentLayer.layer.show) {
      switchLayerShow.innerHTML = '隐藏图层';
    } else {
      switchLayerShow.innerHTML = '显示图层';
    }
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
  viewer.imageryLayers.remove(currentLayer.layer);
    layerList.removeChild(currentLayer.layerItem);
  layers.splice(layers.indexOf(currentLayer), 1);
}

// 切换图层显隐
switchLayerShow.onclick = function () {
  if (currentLayer.layer.show) {
    currentLayer.layerItem.style.color = '#ccc';
  } else {
    currentLayer.layerItem.style.color = '#000'
  }
  currentLayer.layer.show = !currentLayer.layer.show;
}
