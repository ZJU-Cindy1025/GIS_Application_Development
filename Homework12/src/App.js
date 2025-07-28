import React, { Component } from 'react'
import { Layout, Button, Collapse, message } from 'antd'
import axios from 'axios'
import './App.css'
import * as Cesium from "cesium/Cesium";

const { Sider, Content } = Layout;
const { Panel } = Collapse;

export default class App extends Component {
    state = {
        bufferDist: 50,
        bufferInfo: []
    }
    componentDidMount() {
        var viewer = new Cesium.Viewer('cesiumContainer');
    }
    render() {

        return (
            <Layout className="app">
                <Sider className="sider">
                    <Button type="primary" onClick={() => {
                        axios.get('http://10.195.76.8:5000/v1.0/api/meta', {
                            params: {
                                name: 'hangzhou_432.tif'
                            }
                        })
                            .then((res) => {
                                console.log(res.data)
                            })
                    }
                    }>获取元数据</Button>
                    <Button type="primary" onClick={() => {
                        axios.post('http://10.195.76.8:5000/v1.0/api/buffer', {
                            "dist": 2,
                            "geom": "POLYGON ((0 0, 0 1, 1 1, 1 0, 0 0))"
                        })
                            .then((res) => {
                                console.log(res.data);
                            })
                    }
                    }>获取缓冲区</Button>
                </Sider>
                <Content className="content">
                    <Collapse className="collapse"></Collapse>
                    <div className="cesiumContainer" id="cesiumContainer"></div>
                </Content>
            </Layout>
        )
    }
}
