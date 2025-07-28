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
});
// 隐藏CreditsDisplay
viewer._cesiumWidget._creditContainer.style.display = "none";

// 获取所需的DOM元素
let mapBookmark = document.getElementById('mapBookmark');
let bookmarkName = document.getElementById('bookmarkName');
let addBookmark = document.getElementById('addBookmark');
let bookmarkList = document.getElementById('bookmarkList');
let bookmarks = []; // 用于存储地图书签的数组

// 给地图书签工具添加拖拽效果
drag(mapBookmark);

// 创建书签【确定】按钮单击响应函数
addBookmark.onclick = function () {
  // 若书签名为空，则不创建
  if (!bookmarkName.value) {
    alert('书签名不能为空');
    return;
  }

  // 若书签名重复，则不创建
  if (bookmarks.length) {
    for (let i = 0; i < bookmarks.length; i++) {
      if (bookmarks[i].name === bookmarkName.value) {
        alert('书签名不能重复');
        return;
      }
    }
  }

  // 地图书签对象，包含书签名、相机位置、相机姿态等信息
  let bookmarkObj = {
    name: bookmarkName.value,
    // viewer.camera.positionWC是一个对象，需要先拷贝一份再赋值给destination，
    // 否则destination和viewer.camera.positionWC将会保存同一份地址
    // JSON.stringify()和JSON.parse()分别用于将JS对象转换为字符串和将字符串解析为JS对象
    destination: JSON.parse(JSON.stringify(viewer.camera.positionWC)),
    // 相机视角
    orientation: {
      heading: viewer.camera.heading,
      pitch: viewer.camera.pitch,
      roll: viewer.camera.roll
    }
  }
  // 将地图书签对象添加到bookmarks中，并将输入框清空
  bookmarks.push(bookmarkObj);
  bookmarkName.value = null;

  // 使用li创建一个书签元素，并设置li的文字
  let bookmarkItem = document.createElement('li');
  bookmarkItem.innerHTML = bookmarkObj.name;

  // 书签项点击事件
  bookmarkItem.onclick = function () {
    viewer.camera.flyTo({
      destination: bookmarkObj.destination,
      orientation: bookmarkObj.orientation
    })
  }

  // 书签项右键菜单
  bookmarkItem.oncontextmenu = function (e) {
    let menu = document.getElementById('menu');
    let removeBookmarks = document.getElementById('removeBookmark');

    let menuWidth = 96; // 菜单面板宽度，暂时写死
    let menuHeight = 37; // 菜单面板高度，暂时写死
    let docWidth = document.documentElement.clientWidth;  // 文档可视宽度
    let docHeight = document.documentElement.clientHeight;  // 文档可视宽度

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

    // 删除地图书签
    removeBookmarks.onclick = function () {
      let currentBookmarkName = e.target.innerHTML;
      for (let i in bookmarks) {
        if (bookmarks[i].name === currentBookmarkName) {
          bookmarks.splice(i, 1);
        }
      }
      bookmarkList.removeChild(e.target);
    }

    // 阻止浏览器默认右键菜单出现
    return false;
  }

  // 书签列表添加书签项
  bookmarkList.appendChild(bookmarkItem);
}

// 点击文档后菜单隐藏
document.onclick = function () {
  menu.style.display = 'none';
}

// 加载topojson
let data = viewer.dataSources.add(
  Cesium.GeoJsonDataSource.load(
    "../../assets/ne_10m_us_states.json",
    {
      stroke: Cesium.Color.WHITE,
      fill: Cesium.Color.WHITE.withAlpha(0.5),
      strokeWidth: 15,
    }
  )
);
viewer.flyTo(data);

// 实现鼠标悬浮高亮效果
let handler = new Cesium.ScreenSpaceEventHandler(viewer.canvas);
let eventType = Cesium.ScreenSpaceEventType.MOUSE_MOVE;
let picked, prevPicked;
// 注册事件
handler.setInputAction(function (event) {
  picked = viewer.scene.pick(event.endPosition);
  if (Cesium.defined(prevPicked)) {
    prevPicked.id.polygon.material = Cesium.Color.WHITE.withAlpha(0.5);
  }
  if (Cesium.defined(picked) && picked?.id instanceof Cesium.Entity) {
    picked.id.polygon.material = Cesium.Color.LIGHTSKYBLUE.withAlpha(0.5);
    prevPicked = picked;
  }
}, eventType);