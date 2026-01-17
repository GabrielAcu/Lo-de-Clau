import React from 'react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell,
    BarChart, Bar
} from 'recharts';

const SimpleChart = ({ type = 'line', data, xKey, yKey, colors = ['#8884d8', '#82ca9d', '#ffc658'], height = 300 }) => {
    if (!data || data.length === 0) {
        return <div style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Sin datos disponibles</div>;
    }

    const renderChart = () => {
        switch (type) {
            case 'line':
                return (
                    <LineChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey={xKey} />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        {Array.isArray(yKey) ? (
                            yKey.map((key, i) => (
                                <Line key={key} type="monotone" dataKey={key} stroke={colors[i % colors.length]} activeDot={{ r: 8 }} />
                            ))
                        ) : (
                            <Line type="monotone" dataKey={yKey} stroke={colors[0]} activeDot={{ r: 8 }} />
                        )}
                    </LineChart>
                );
            case 'pie':
                return (
                    <PieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey={yKey}
                            nameKey={xKey}
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                            ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                    </PieChart>
                );
            case 'bar':
                return (
                    <BarChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey={xKey} stroke="#888" />
                        <YAxis stroke="#888" />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333' }}
                            itemStyle={{ color: '#fff' }}
                        />
                        <Legend wrapperStyle={{ paddingTop: '20px' }} />
                        {Array.isArray(yKey) ? (
                            yKey.map((key, i) => (
                                <Bar key={key} dataKey={key} fill={colors[i % colors.length]} radius={[4, 4, 0, 0]} />
                            ))
                        ) : (
                            <Bar dataKey={yKey} fill={colors[0]} radius={[4, 4, 0, 0]} />
                        )}
                    </BarChart>
                );
            default:
                return <div>Tipo de gráfico no soportado</div>;
        }
    };

    return (
        <div className="simple-chart" style={{ width: '100%', height }}>
            <ResponsiveContainer width="100%" height="100%">
                {renderChart()}
            </ResponsiveContainer>
        </div>
    );
};

export default SimpleChart;
