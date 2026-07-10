import { useEffect, useRef, useState, useCallback } from 'react';
import * as d3 from 'd3';
import { ZoomIn, ZoomOut, Maximize2, Link2 } from 'lucide-react';
import type { Book, Connection } from '@/types';
import { categoryInfo } from '@/data/mockData';

interface GraphNode {
  id: string;
  title: string;
  author?: string;
  category: string;
  categoryColor: string;
  x: number;
  y: number;
  vx?: number;
  vy?: number;
}

interface GraphLink {
  source: string | GraphNode;
  target: string | GraphNode;
  annotation?: string;
  weight?: number;
}

interface GraphViewProps {
  books: Book[];
  connections: Connection[];
  onSelectBook: (book: Book | null) => void;
  onAddConnection: (from: string, to: string) => void;
  selectedBookId?: string;
}

export function GraphView({ books, connections, onSelectBook, onAddConnection, selectedBookId }: GraphViewProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [selectedNodes, setSelectedNodes] = useState<string[]>([]);
  const [scale, setScale] = useState(1);
  const [tooltip, setTooltip] = useState<{ x: number; y: number; book?: Book; connection?: Connection } | null>(null);

  const handleZoom = useCallback((delta: number) => {
    setScale(prev => Math.max(0.3, Math.min(2, prev + delta)));
  }, []);

  const handleReset = useCallback(() => {
    setScale(1);
    setSelectedNodes([]);
    onSelectBook(null);
  }, [onSelectBook]);

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    const container = svgRef.current.parentElement;
    if (!container) return;
    
    const width = container.clientWidth;
    const height = container.clientHeight;

    svg.selectAll('*').remove();

    const g = svg.append('g').attr('transform', `scale(${scale}) translate(${width / 2 / scale}, ${height / 2 / scale})`);

    const categoryCenters: Record<string, { x: number; y: number }> = {
      art: { x: -200, y: -150 },
      ai: { x: 200, y: -150 },
      investment: { x: 200, y: 150 },
      literature: { x: -200, y: 150 },
      science: { x: 0, y: 0 },
      history: { x: -300, y: 0 },
      other: { x: 300, y: 0 },
    };

    const nodes: GraphNode[] = books.map(book => ({
      id: book.id,
      title: book.title,
      author: book.author,
      category: book.category,
      categoryColor: categoryInfo[book.category].color,
      x: categoryCenters[book.category].x + (Math.random() - 0.5) * 100,
      y: categoryCenters[book.category].y + (Math.random() - 0.5) * 100,
    }));

    const links: GraphLink[] = connections.map(conn => ({
      source: conn.from,
      target: conn.to,
      annotation: conn.annotation,
      weight: conn.weight || 0.5,
    }));

    const nodeMap = new Map<string, GraphNode>();
    nodes.forEach(node => nodeMap.set(node.id, node));

    const simulation = d3.forceSimulation<GraphNode>(nodes)
      .force('link', d3.forceLink<GraphNode, GraphLink>(links).id(d => d.id).distance(d => 200 - (d.weight || 0.5) * 100))
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(0, 0))
      .force('collision', d3.forceCollide().radius(40))
      .force('category', d3.forceX<GraphNode>((d) => categoryCenters[d.category].x).strength(0.1))
      .force('categoryY', d3.forceY<GraphNode>((d) => categoryCenters[d.category].y).strength(0.1));

    const link = g.append('g')
      .selectAll('line')
      .data(links)
      .join('line')
      .attr('stroke', '#B8A89A')
      .attr('stroke-width', (d) => (d.weight || 0.5) * 2)
      .attr('opacity', 0.6);

    const linkLabels = g.append('g')
      .selectAll('text')
      .data(links.filter((d) => d.annotation))
      .join('text')
      .attr('font-size', '12px')
      .attr('fill', '#8A827E')
      .style('pointer-events', 'none')
      .text((d) => d.annotation || '');

    const nodeGroup = g.append('g')
      .selectAll('g')
      .data(nodes)
      .join('g')
      .attr('cursor', 'pointer');

    nodeGroup.append('circle')
      .attr('r', 22)
      .attr('fill', (d) => `${d.categoryColor}30`)
      .attr('stroke', (d) => d.categoryColor)
      .attr('stroke-width', (d) => selectedBookId === d.id || selectedNodes.includes(d.id) ? 3 : 2);

    nodeGroup.append('text')
      .attr('font-size', '10px')
      .attr('fill', (d) => d.categoryColor)
      .attr('text-anchor', 'middle')
      .attr('dy', '-5px')
      .text((d) => d.title.slice(0, 4));

    nodeGroup.append('text')
      .attr('font-size', '8px')
      .attr('fill', '#8A827E')
      .attr('text-anchor', 'middle')
      .attr('dy', '10px')
      .text((d) => d.title.slice(0, 6));

    nodeGroup.on('click', function(_event, d) {
      const clickedBook = books.find(b => b.id === d.id);
      if (!clickedBook) return;

      onSelectBook(clickedBook);

      setSelectedNodes(prev => {
        if (prev.includes(d.id)) {
          return prev.filter(id => id !== d.id);
        } else {
          const newSelected = [...prev, d.id];
          if (newSelected.length === 2) {
            onAddConnection(newSelected[0], newSelected[1]);
            return [];
          }
          return newSelected;
        }
      });
    });

    link.on('mouseenter', function(event, d) {
      const sourceId = typeof d.source === 'object' ? d.source.id : d.source;
      const targetId = typeof d.target === 'object' ? d.target.id : d.target;
      const connection = connections.find(c => 
        (c.from === sourceId && c.to === targetId) || 
        (c.from === targetId && c.to === sourceId)
      );
      if (connection) {
        setTooltip({ x: event.clientX, y: event.clientY, connection });
      }
    }).on('mouseleave', () => {
      setTooltip(null);
    });

    nodeGroup.on('mouseenter', function(event, d) {
      const book = books.find(b => b.id === d.id);
      if (book) {
        setTooltip({ x: event.clientX, y: event.clientY, book });
      }
    }).on('mouseleave', () => {
      setTooltip(null);
    });

    svg.on('click', () => {
      setSelectedNodes([]);
      onSelectBook(null);
    });

    simulation.on('tick', () => {
      link.attr('x1', (d) => {
        const source = typeof d.source === 'object' ? d.source : nodeMap.get(d.source as string);
        return source?.x ?? 0;
      })
      .attr('y1', (d) => {
        const source = typeof d.source === 'object' ? d.source : nodeMap.get(d.source as string);
        return source?.y ?? 0;
      })
      .attr('x2', (d) => {
        const target = typeof d.target === 'object' ? d.target : nodeMap.get(d.target as string);
        return target?.x ?? 0;
      })
      .attr('y2', (d) => {
        const target = typeof d.target === 'object' ? d.target : nodeMap.get(d.target as string);
        return target?.y ?? 0;
      });

      linkLabels.attr('x', (d) => {
        const source = typeof d.source === 'object' ? d.source : nodeMap.get(d.source as string);
        const target = typeof d.target === 'object' ? d.target : nodeMap.get(d.target as string);
        return ((source?.x ?? 0) + (target?.x ?? 0)) / 2;
      }).attr('y', (d) => {
        const source = typeof d.source === 'object' ? d.source : nodeMap.get(d.source as string);
        const target = typeof d.target === 'object' ? d.target : nodeMap.get(d.target as string);
        return ((source?.y ?? 0) + (target?.y ?? 0)) / 2 - 10;
      });

      nodeGroup.attr('transform', (d) => `translate(${d.x}, ${d.y})`);
    });

    return () => {
      simulation.stop();
    };
  }, [books, connections, selectedBookId, selectedNodes, scale, onSelectBook, onAddConnection]);

  return (
    <div className="relative w-full h-full">
      <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
        <button
          onClick={() => handleZoom(0.1)}
          className="p-2 bg-morandi-card rounded-lg hover:bg-morandi-accent/20 transition-colors"
        >
          <ZoomIn size={18} className="text-morandi-text" />
        </button>
        <button
          onClick={() => handleZoom(-0.1)}
          className="p-2 bg-morandi-card rounded-lg hover:bg-morandi-accent/20 transition-colors"
        >
          <ZoomOut size={18} className="text-morandi-text" />
        </button>
        <button
          onClick={handleReset}
          className="p-2 bg-morandi-card rounded-lg hover:bg-morandi-accent/20 transition-colors"
        >
          <Maximize2 size={18} className="text-morandi-text" />
        </button>
      </div>

      <div className="absolute top-4 left-4 z-10 bg-morandi-card/90 backdrop-blur rounded-lg p-4">
        <h3 className="text-sm font-medium text-morandi-text mb-2">操作提示</h3>
        <ul className="text-xs text-morandi-textLight space-y-1">
          <li>• 点击节点查看书籍详情</li>
          <li>• 选中两个节点创建关联</li>
          <li>• 悬停连线查看批注</li>
          <li>• 滚轮缩放视图</li>
        </ul>
      </div>

      {selectedNodes.length > 0 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 bg-morandi-accent text-white px-4 py-2 rounded-lg text-sm">
          <Link2 size={16} className="inline mr-2" />
          已选中 {selectedNodes.length}/2 个节点，点击下一个节点创建关联
        </div>
      )}

      <svg
        ref={svgRef}
        className="w-full h-full cursor-crosshair"
        style={{ background: '#F5F3EF' }}
      />

      {tooltip && (
        <div
          className="fixed bg-morandi-card/95 backdrop-blur rounded-lg shadow-xl p-3 z-50 pointer-events-none max-w-xs"
          style={{ left: tooltip.x + 10, top: tooltip.y + 10 }}
        >
          {tooltip.book ? (
            <>
              <h4 className="font-medium text-morandi-text">{tooltip.book.title}</h4>
              {tooltip.book.author && (
                <p className="text-sm text-morandi-textLight">{tooltip.book.author}</p>
              )}
              {tooltip.book.inspiration && (
                <p className="text-xs text-morandi-textLight mt-2 italic">"{tooltip.book.inspiration}"</p>
              )}
            </>
          ) : tooltip.connection ? (
            <>
              <h4 className="font-medium text-morandi-text">关联批注</h4>
              <p className="text-sm text-morandi-textLight mt-1">{tooltip.connection.annotation}</p>
            </>
          ) : null}
        </div>
      )}
    </div>
  );
}
