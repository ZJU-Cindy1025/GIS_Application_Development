module.exports = {
    devServer: {
        port: 8090,
        proxy: {
            '/api': {
                target: 'https://www.supermapol.com/',
                ws: true,
                changeOrigin: true,
                pathRewrite: {
                    '^/api': ''
                }
            }
        }
    },
    configureWebpack: {
        devtool: 'source-map'
    },
    transpileDependencies: ["@cesium/engine","@cesium/widgets"]
}
