// 引入drag.js
import drag from '../api/drag.js';

// 设置token
Cesium.Ion.defaultAccessToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJlMDgxMjVlMC1mMGFjLTQyMmItOGQ0OS04NWRlMWFjNjkzNzEiLCJpZCI6MzY3MjQsImlhdCI6MTYwMzk2MTAyNX0.K7hSLCivc8B80iwGQJwm3L9qjBbwGhBq0YhS77YXN7I';

//创建Cesium三维窗口
let viewer = new Cesium.Viewer('cesiumContainer', {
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

// 获取所需的DOM元素
let addData = document.getElementById('addData');
let addDataBtn = document.getElementById('addDataBtn');
let layerManage = document.getElementById('layerManage');
let layerList = document.getElementById('layerList');
let menu = document.getElementById('menu');

let layers = [];  // 图层数组
let layerObj; // 图层对象
let currentDelLayerName; //当前要删除的图层名
let currentSymLayerName; //当前要符号化的图层名

// 给图层管理面板和添加数据面板添加拖拽效果
drag(layerManage);
drag(addData);

// 添加数据
addDataBtn.onclick = function () {
  let layerSelect = document.getElementById('layerSelect');

  // 判断是否已添加该图层
  for (let layer of layers) {
    if (layer.name === layerSelect.value) {
      alert('该图层已存在，请不要重复添加');
      return;
    }
  }

  // 根据选项加载geojson
  switch (layerSelect.value) {
    case '浙江近海叶绿素a':
      layerObj = {
        id: '001',
        name: '浙江近海叶绿素a',
        show: true
      }
      let promise = Cesium.GeoJsonDataSource.load('../../assets/chla.geojson');
      // 异步加载geojson，同时给数据命名
      promise.then(function (dataSource) {
        dataSource.name = '浙江近海叶绿素a';
        viewer.dataSources.add(dataSource);
        // viewer.flyTo(dataSource);   // 移动相机至datasource
      })
      break;
    case '黄东海温盐深':
      layerObj = {
        id: '002',
        name: '黄东海温盐深',
        show: true
      }
      let promise2 = Cesium.GeoJsonDataSource.load('../../assets/黄东海温盐深.geojson');
      promise2.then(function (dataSource) {
        dataSource.name = '黄东海温盐深';
        viewer.dataSources.add(dataSource);
        // viewer.flyTo(dataSource);   // 移动相机至datasource
      })
      break;
    default:
      break;
  }

  // 使用li创建一个图层列表元素，并设置li的文字和右击事件
  let layerItem = document.createElement('li');
  layerItem.innerHTML = layerObj.name;
  layerItem.oncontextmenu = function (e) {
    let menuWidth = 96; // 菜单面板宽度，暂时写死
    let menuHeight = 70; // 菜单面板高度，暂时写死
    let docWidth = document.documentElement.clientWidth;  // 文档可视宽度
    let docHeight = document.documentElement.clientHeight;  // 文档可视宽度

    // 获取右键菜单相关的DOM
    let removeLayer = document.getElementById('removeLayer');
    let symbolize = document.getElementById('symbolize');
    let symbolization = document.getElementById('symbolization');
    let closeSym = document.getElementById('closeSym');
    let symbolizeBtn = document.getElementById('symbolizeBtn');
    drag(symbolization);

    // 设置菜单出现的位置，弹出菜单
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

    // 删除图层
    removeLayer.onclick = function () {
      currentDelLayerName = e.target.innerHTML;
      let layer = viewer.dataSources.getByName(currentDelLayerName)[0];
      viewer.dataSources.remove(layer);
      layerList.removeChild(e.target);
      for (let i in layers) {
        if (layers[i].name === currentDelLayerName) {
          layers.splice(i, 1);
        }
      }

      if (currentDelLayerName === currentSymLayerName) {
        symbolization.style.display = 'none';
      }
    }

    // 弹出符号化面板
    symbolize.onclick = function () {
      if (symbolization.style.display !== 'block') {
        symbolization.style.display = 'block';
      }
      currentSymLayerName = e.target.innerHTML;
    }

    // 关闭符号化面板
    closeSym.onclick = function () {
      symbolization.style.display = 'none';
    }

    // 执行符号化
    symbolizeBtn.onclick = function () {
      let symbolIcon = document.getElementById('symbolIcon');
      let symbolColor = document.getElementById('symbolColor');
      let symbolScale = document.getElementById('symbolScale');

      let icon = symbolIcon.value;
      let color = symbolColor.value;
      let scale = symbolScale.value||32;

      let layer = viewer.dataSources.getByName(currentSymLayerName)[0];
      let entities = layer.entities.values;
      for (let entity of entities) {
        entity.billboard.image = `../../assets/icons/${icon}_64.png`;
        entity.billboard.color = new Cesium.Color.fromCssColorString(color);
        entity.billboard.scale = scale / 64;
      }
    }

    // 阻止浏览器默认右键菜单出现
    return false;
  }

  // layers数组中添加图层项
  layers.push(layerObj);
  // 将图层列表元素添加到图层列表中
  layerList.appendChild(layerItem);
}

// 点击文档后菜单隐藏
document.onclick = function () {
  menu.style.display = 'none';
}

// 加载gltf
let woodTower = viewer.entities.add({
  name: 'Wood_Tower',
  position: Cesium.Cartesian3.fromDegrees(120, 30, 0),
  model: {
    show: true,
    uri: "../../assets/Wood_Tower.glb",
    scale: 1.0, // 缩放比例
    minimumPixelSize: 128,
    color: new Cesium.Color.fromCssColorString('#50a3f2'),
  }
})
viewer.trackedEntity = woodTower; // 相机追踪模型 

// 加载3D Tiles
let tileset = viewer.scene.primitives.add(
  new Cesium.Cesium3DTileset({
    url: "../../assets/Tileset/tileset.topojson",
  })
);
//viewer.zoomTo(tileset);
tileset.style = new Cesium.Cesium3DTileStyle({
  color: {
    conditions: [
      ["${Height} < 8", "color('#13293D')"],
      ["${Height} < 60", "color('#1B98E0')"],
      ["${Height} < 120", "color('#7BB2E5')"],
      ["true", "color('#E8F1F2', 0.5)"]
    ],
  },
});
