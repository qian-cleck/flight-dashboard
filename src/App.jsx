// src/App.jsx
import React, { useEffect, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import * as echarts from 'echarts';

function App() {
  const [mapData, setMapData] = useState(null);

  // 1. 加载地图数据
  useEffect(() => {
    fetch('/china.json') // 读取 public 文件夹里的 china.json
      .then(response => response.json())
      .then(chinaJson => {
        echarts.registerMap('china', chinaJson); // 注册地图
        setMapData(true); // 标记地图加载完成
      })
      .catch(error => {
        console.error('地图加载失败:', error);
        // 如果加载失败，从备选地址加载
        fetch('https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json')
          .then(res => res.json())
          .then(data => {
            echarts.registerMap('china', data);
            setMapData(true);
          });
      });
  }, []);

  // 2. 模拟航班数据（城市和航线）
  const cityData = [
    { name: '北京', value: [116.4074, 39.9042] },
    { name: '上海', value: [121.4737, 31.2304] },
    { name: '广州', value: [113.2644, 23.1291] },
    { name: '成都', value: [104.0657, 30.5702] },
    { name: '昆明', value: [102.7122, 25.0406] },
  ];

  const routes = [
    { coords: [[116.4074, 39.9042], [121.4737, 31.2304]], name: '北京→上海' },
    { coords: [[121.4737, 31.2304], [113.2644, 23.1291]], name: '上海→广州' },
    { coords: [[113.2644, 23.1291], [104.0657, 30.5702]], name: '广州→成都' },
    { coords: [[104.0657, 30.5702], [116.4074, 39.9042]], name: '成都→北京' },
    { coords: [[104.0657, 30.5702], [102.7122, 25.0406]], name: '成都→昆明' },
  ];

  // 3. ECharts 配置
  const option = {
    title: {
      text: '✈️ 中飞院 - 飞行航线可视化面板',
      left: 'center',
      textStyle: { fontSize: 24, fontWeight: 'bold', color: '#1e293b' }
    },
    tooltip: {
      trigger: 'item',
      formatter: function(params) {
        return params.name ? params.name : '航线';
      }
    },
    geo: {
      map: 'china',
      roam: true, // 允许鼠标缩放拖动
      zoom: 1.2,
      itemStyle: {
        areaColor: '#e8f0fe', // 陆地颜色
        borderColor: '#a0c4ff', // 边界颜色
        borderWidth: 1,
      },
      emphasis: {
        itemStyle: {
          areaColor: '#b3d4fc',
        },
      },
    },
    series: [
      // 航线线条
      {
        type: 'lines',
        coordinateSystem: 'geo',
        data: routes.map(route => ({
          coords: route.coords,
          lineStyle: {
            color: '#3b82f6', // 蓝色线条
            width: 2,
            curveness: 0.2, // 曲线弧度
          },
        })),
        effect: {
          show: true,
          period: 6,
          trailLength: 0.7,
          color: '#fff',
          symbol: 'arrow',
          symbolSize: 6,
        },
      },
      // 城市散点
      {
        type: 'scatter',
        coordinateSystem: 'geo',
        data: cityData.map(city => ({
          name: city.name,
          value: city.value,
        })),
        symbolSize: 12,
        itemStyle: {
          color: '#ff5722',
        },
        label: {
          show: true,
          formatter: '{b}',
          position: 'right',
        },
        emphasis: {
          label: {
            show: true,
          },
        },
      },
    ],
  };

  // 没加载完地图时显示提示
  if (!mapData) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        fontSize: '24px',
        color: '#666'
      }}>
        🗺️ 正在加载地图数据...
      </div>
    );
  }

  return (
    <div style={{ 
      height: '100vh', 
      padding: '20px', 
      backgroundColor: '#f8fafc' 
    }}>
      <ReactECharts option={option} style={{ height: '90%', width: '100%' }} />
    </div>
  );
}

export default App;