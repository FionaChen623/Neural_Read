import { useEffect, useRef, useState, useCallback } from 'react';
import * as d3 from 'd3';
import { ZoomIn, ZoomOut, Maximize2, Link2, MousePointer2 } from 'lucide-react';
import type { Book, Connection } from '@/types';
import type { CategoryInfo } from '@/types';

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
  categoryRecord: Record<string, CategoryInfo>;
}

export function GraphView({ books, connections, onSelectBook, onAddConnection, selectedBookId, categoryRecord }: GraphViewProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [selectedNodes, setSelectedNodes] = useState<string[]>([]);
  const [scale, setScale] = useState(1);
  const [tooltip, setTooltip] = useState<{ x: number; y: number; book?: Book; connection?: Connection } | null>(null);
  const [isConnectMode, setIsConnectMode] = useState(false);

  const handleZoom = useCallback((delta: number) => {
    setScale(prev => Math.max(0.3, Math.min(2, prev + delta)));
  }, []);

  const handleReset = useCallback(() => {
    setScale(1);
    setSelectedNodes([]);
    setIsConnectMode(false);
    onSelectBook(null);
  }, [onSelectBook]);

  const toggleConnectMode = useCallback(() => {
    setIsConnectMode(prev => !prev);
    if (!isConnectMode) {
      setSelectedNodes([]);
    }
  }, [isConnectMode]);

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

    const getCategoryCenter = (category: string) => {
      return categoryCenters[category] || { x: 0, y: 0 };
    };

    const nodes: GraphNode[] = books.map(book => ({
      id: book.id,
      title: book.title,
      author: book.author,
      category: book.category,
      categoryColor: categoryRecord[book.category]?.color || '#B8A89A',
      x: getCategoryCenter(book.category).x + (Math.random() - 0.5) * 100,
      y: getCategoryCenter(book.category).y + (Math.random() - 0.5) * 100,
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
      .force('link', d3.forceLink<GraphNode, GraphLink>(links).id(d => d.id).distance(d => 250 - (d.weight || 0.5) * 100))
      .force('charge', d3.forceManyBody().strength(-400))
      .force('center', d3.forceCenter(0, 0))
      .force('collision', d3.forceCollide().radius(60))
      .force('category', d3.forceX<GraphNode>((d) => getCategoryCenter(d.category).x).strength(0.1))
      .force('categoryY', d3.forceY<GraphNode>((d) => getCategoryCenter(d.category).y).strength(0.1));

    const link = g.append('g')
      .selectAll('line')
      .data(links)
      .join('line')
      .attr('stroke', '#B8A89A')
      .attr('stroke-width', (d) => (d.weight || 0.5) * 2.5)
      .attr('opacity', 0.5);

    const nodeGroup = g.append('g')
      .selectAll('g')
      .data(nodes)
      .join('g')
      .attr('cursor', isConnectMode ? 'crosshair' : 'pointer');

    nodeGroup.append('circle')
      .attr('r', 28)
      .attr('fill', (d) => `${d.categoryColor}25`)
      .attr('stroke', (d) => {
        if (selectedBookId === d.id) return '#5C5552';
        if (selectedNodes.includes(d.id)) return '#5C5552';
        return d.categoryColor;
      })
      .attr('stroke-width', (d) => {
        if (selectedBookId === d.id) return 4;
        if (selectedNodes.includes(d.id)) return 4;
        return 2.5;
      });

    nodeGroup.append('text')
      .attr('font-size', '14px')
      .attr('font-weight', 500)
      .attr('fill', '#333333')
      .attr('text-anchor', 'middle')
      .attr('dy', '5px')
      .style('pointer-events', 'none')
      .text((d) => d.title.slice(0, 6));

    nodeGroup.on('click', function(event, d) {
      event.stopPropagation();
      const clickedBook = books.find(b => b.id === d.id);
      if (!clickedBook) return;

      if (isConnectMode) {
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
      } else {
        onSelectBook(clickedBook);
      }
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
      if (isConnectMode) {
        setSelectedNodes([]);
      } else {
        onSelectBook(null);
      }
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

      nodeGroup.attr('transform', (d) => `translate(${d.x}, ${d.y})`);
    });

    return () => {
      simulation.stop();
    };
  }, [books, connections, selectedBookId, selectedNodes, scale, onSelectBook, onAddConnection, isConnectMode, categoryRecord]);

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
        <button
          onClick={toggleConnectMode}
          className={`
            flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all
            ${isConnectMode
              ? 'bg-morandi-accent text-white shadow-md'
              : 'bg-morandi-card text-morandi-textLight hover:bg-morandi-accent/20'
            }
          `}
        >
          <Link2 size={16} />
          {isConnectMode ? '退出关联' : '关联模式'}
        </button>
      </div>

      <div className="absolute top-4 left-4 z-10 bg-morandi-card/90 backdrop-blur rounded-lg p-4">
        <h3 className="text-sm font-medium text-morandi-text mb-2">操作提示</h3>
        <ul className="text-xs text-morandi-textLight space-y-1">
          <li>• 点击节点查看书籍详情</li>
          <li>• <strong className="text-morandi-accent">关联模式</strong>：选中两个节点创建关联</li>
          <li>• 悬停连线查看批注</li>
          <li>• 滚轮缩放视图</li>
        </ul>
      </div>

      {isConnectMode && selectedNodes.length > 0 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 bg-morandi-accent text-white px-4 py-2 rounded-lg text-sm">
          <MousePointer2 size={16} className="inline mr-2" />
          已选中 {selectedNodes.length}/2 个节点，点击下一个节点创建关联
        </div>
      )}

      <svg
        ref={svgRef}
        className="w-full h-full"
        style={{ background: '#F5F3EF', cursor: isConnectMode ? 'crosshair' : 'pointer' }}
      />

      {tooltip && (
        <div
          className="fixed bg-white/98 backdrop-blur-sm rounded-xl shadow-2xl p-4 z-50 pointer-events-none max-w-xs border border-morandi-accent/20"
          style={{
            left: Math.min(tooltip.x + 15, window.innerWidth - 340),
            top: tooltip.y + 15,
            boxShadow: '0 10px 40px rgba(0,0,0,0.1)'
          }}
        >
          {tooltip.book ? (
            <>
              <h4 className="font-medium text-morandi-text text-base">{tooltip.book.title}</h4>
              {tooltip.book.author && (
                <p className="text-sm text-morandi-textLight mt-1">{tooltip.book.author}</p>
              )}
              {tooltip.book.inspiration && (
                <p className="text-sm text-morandi-textLight mt-2 leading-relaxed">"{tooltip.book.inspiration}"</p>
              )}
            </>
          ) : tooltip.connection ? (
            <>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full bg-morandi-accent" />
                <h4 className="font-medium text-morandi-text text-sm">关联批注</h4>
              </div>
              <p className="text-sm text-morandi-textLight leading-relaxed">{tooltip.connection.annotation}</p>
            </>
          ) : null}
        </div>
      )}
    </div>
  );
}
