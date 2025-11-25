import {Deck} from '@deck.gl/core';
import {PolygonLayer} from '@deck.gl/layers';
import {healpixToPolygon} from '@math.gl/geospatial';

const deck = new Deck({
    initialViewState: {longitude: 0, latitude: 0, zoom: 1},
    controller: true,
    layers: []
});

fetch('http://localhost:8082/aggregate?collections=sentinel-2-l2a&aggregations=healpix_level_5_frequency')
    .then(r => r.json())
    .then(data => {
        const buckets = data.aggregations.healpix_level_5_frequency.buckets;
        const max = Math.max(...buckets.map(b => b.doc_count));
        
        const polygons = buckets.map(bucket => ({
            polygon: healpixToPolygon(bucket.key, 5),
            count: bucket.doc_count,
            color: [255, 0, 0, 255 * (bucket.count / max)]
        }));
        
        deck.setProps({
            layers: [
                new PolygonLayer({
                    data: polygons,
                    getPolygon: d => d.polygon,
                    getFillColor: d => d.color,
                    getLineColor: [0, 0, 0],
                    lineWidthMinPixels: 1
                })
            ]
        });
    });