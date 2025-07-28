/**
 * 1)	在网页上创建工具按钮，通过点击该按钮实现数据加载工具面板的显示与隐藏。
 */
// 先获取切换显影按钮和添加数据面板的DOM元素
let switchAddDataBtn = document.getElementById('switchAddDataBtn');
let addDataPanel = document.getElementById('addDataPanel');
// 为切换显影按钮绑定点击事件
switchAddDataBtn.onclick = function () {
  // 若添加数据面板未隐藏，则将其隐藏，并更改切换显影按钮文字
  if (addDataPanel.style.display !== 'none') {
    addDataPanel.style.display = 'none';
    switchAddDataBtn.innerHTML = '打开添加数据面板';
  } else {
    // 若添加数据面板已经隐藏，则将其显示，并更改切换显影按钮文字
    addDataPanel.style.display = 'block';
    switchAddDataBtn.innerHTML = '关闭添加数据面板';
  }
}

/**
 * 2)	当用户勾选【选择站位】时，应出现对应的站位输入控件，若不勾选，则隐藏相应控件。
 */
// 先获取【选择站位】多选框和站位选择器的DOM元素
let selectStation = document.getElementById('selectStation');
let stationSelector = document.getElementById('stationSelector');
// 为【选择站位】多选框绑定点击事件
selectStation.onclick = function () {
  if (selectStation.checked) {
    stationSelector.style.display = 'block';
    addDataPanel.style.height = '330px'
  } else {
    stationSelector.style.display = 'none'
    addDataPanel.style.height = '306px'
  }
}

/**
 * 3)	当用户点击【添加数据】按钮后，收集用户输入的信息，并封装成一个JavaScript对象。
 */
// 先获取【添加数据】按钮元素和输入控件
let okBtn = document.getElementById('okBtn');
let selects = document.getElementsByTagName('select');
let inputs = document.getElementsByTagName('input');
// 为【添加数据】按钮绑定点击事件
okBtn.onclick = function () {
  // 先创建空对象用于存放用户输入
  let userInput = {};
  let spaceRange = [];
  // 将空间范围整理成数组
  for (let i = 0; i < 4; i++) {
    spaceRange.push(inputs[i].value);
  }

  userInput.dataType = selects[0].value;
  userInput.spaceRange = spaceRange;
  if (selectStation.checked) {
    userInput.station = selects[1].value;
  }

  console.log(userInput);
}

/**
 * 4)	实现添加数据面板的拖拽功能
 * 即当鼠标在面板上点击并移动时，可以改变面板在网页中的位置，当鼠标再次松开时，停止拖拽
 */
// 判断鼠标位置是否在边框区
function isMouseOnBuffer(mouseX, mouseY, bufferX, bufferY, x1, y1, x2, y2) {
  if ((Math.abs(mouseX - x1) < bufferX || Math.abs(mouseX - x2) < bufferX) || (Math.abs(mouseY - y1) < bufferY || Math.abs(mouseY - y2) < bufferY)) {
    return true;
  } else {
    return false;
  }
}

// 鼠标在被拖拽元素上按下时开始准备拖拽
addDataPanel.onmousedown = function (e) {
  let ex1 = e.clientX, ey1 = e.clientY; // 鼠标的水平和垂直坐标
  let boxLeft = addDataPanel.offsetLeft, boxTop = addDataPanel.offsetTop;
  
  let boxRight = boxLeft + addDataPanel.offsetWidth, boxBottom = boxTop + addDataPanel.offsetHeight;
  let bufferX = 20, bufferY = 20; // addDataPanel面板边框的水平和垂直容差
  // 若鼠标不在边框附近，不触发拖拽
  if (!isMouseOnBuffer(ex1, ey1, bufferX, bufferY, boxLeft, boxTop, boxRight, boxBottom)) {
    return;
  }

  // 每次移动鼠标，根据鼠标的位置重新设置被拖拽元素的位置
  document.onmousemove = function (e) {
    addDataPanel.style.left = boxLeft + e.clientX - ex1 + 'px';
    addDataPanel.style.top = boxTop + e.clientY - ey1 + 'px';
  }
  // 鼠标松开时，停止拖拽
  document.onmouseup = function () {
    document.onmousemove = null;
    document.onmouseup = null;
  }
}