import { useEffect, useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  Search,
  Download,
  ExternalLink,
  BookOpen,
  TrendingUp,
  Zap,
} from 'lucide-react';

interface Literature {
  id: string;
  category: string;
  topicCluster: string;
  title: string;
  authors: string;
  year: number;
  venue: string;
  doi: string;
  url: string;
  citations: string;
  citationSource: string;
  contribution: string;
  readingRecommendation: string;
  relatedIds: string[];
  tags: string[];
}

interface LiteratureData {
  metadata: {
    title: string;
    subtitle: string;
    totalCount: number;
    lastUpdated: string;
    categories: string[];
    topicClusters: string[];
  };
  literature: Literature[];
}

export default function Home() {
  const [data, setData] = useState<LiteratureData | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [selectedLiterature, setSelectedLiterature] = useState<Literature | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Load data
  useEffect(() => {
    fetch('/literature_data.json')
      .then((res) => res.json())
      .then((json) => setData(json))
      .catch((err) => console.error('Failed to load literature data:', err));
  }, []);

  // Filter literature
  const filteredLiterature = useMemo(() => {
    if (!data) return [];

    return data.literature.filter((lit) => {
      const matchesSearch =
        searchQuery === '' ||
        lit.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lit.authors.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lit.contribution.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        selectedCategory === null || lit.category === selectedCategory;

      const matchesTopic =
        selectedTopic === null || lit.topicCluster === selectedTopic;

      return matchesSearch && matchesCategory && matchesTopic;
    });
  }, [data, searchQuery, selectedCategory, selectedTopic]);

  // Calculate statistics
  const stats = useMemo(() => {
    if (!data) return null;

    const categoryCount = data.literature.reduce(
      (acc, lit) => {
        acc[lit.category] = (acc[lit.category] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    const topicCount = data.literature.reduce(
      (acc, lit) => {
        acc[lit.topicCluster] = (acc[lit.topicCluster] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    const yearCount = data.literature.reduce(
      (acc, lit) => {
        acc[lit.year] = (acc[lit.year] || 0) + 1;
        return acc;
      },
      {} as Record<number, number>
    );

    return {
      categoryCount: Object.entries(categoryCount).map(([name, value]) => ({
        name,
        value,
      })),
      topicCount: Object.entries(topicCount).map(([name, value]) => ({
        name,
        value,
      })),
      yearCount: Object.entries(yearCount)
        .map(([year, value]) => ({ year: parseInt(year), value }))
        .sort((a, b) => a.year - b.year),
    };
  }, [data]);

  const handleExportCSV = () => {
    if (filteredLiterature.length === 0) return;

    const headers = [
      'ID',
      '类别',
      '主题簇',
      '题目',
      '作者',
      '年份',
      '出版信息',
      'DOI/URL',
      '引用量',
      '核心贡献',
    ];

    const rows = filteredLiterature.map((lit) => [
      lit.id,
      lit.category,
      lit.topicCluster,
      lit.title,
      lit.authors,
      lit.year,
      lit.venue,
      lit.url,
      lit.citations,
      lit.contribution,
    ]);

    const csv = [
      headers.join(','),
      ...rows.map((row) =>
        row.map((cell) => `"${cell.toString().replace(/"/g, '""')}"`).join(',')
      ),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `BT_Literature_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const COLORS = [
    '#3b82f6',
    '#10b981',
    '#f59e0b',
    '#ef4444',
    '#8b5cf6',
    '#ec4899',
  ];

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-gray-600">加载文献库中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="container py-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
                <BookOpen className="w-8 h-8 text-blue-600" />
                {data.metadata.title}
              </h1>
              <p className="text-sm text-slate-600 mt-1">{data.metadata.subtitle}</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-blue-600">{data.metadata.totalCount}</p>
              <p className="text-xs text-slate-500">核心文献</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-8">
        <Tabs defaultValue="browse" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="browse" className="flex items-center gap-2">
              <Search className="w-4 h-4" />
              浏览与搜索
            </TabsTrigger>
            <TabsTrigger value="statistics" className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              统计分析
            </TabsTrigger>
            <TabsTrigger value="about" className="flex items-center gap-2">
              <Zap className="w-4 h-4" />
              关于
            </TabsTrigger>
          </TabsList>

          {/* Browse Tab */}
          <TabsContent value="browse" className="space-y-6">
            {/* Search and Filters */}
            <Card className="p-6 border-0 shadow-md bg-white">
              <div className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                  <Input
                    placeholder="搜索标题、作者或关键词..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 py-2 text-base"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Select value={selectedCategory || 'all'} onValueChange={(val) => setSelectedCategory(val === 'all' ? null : val)}>
                    <SelectTrigger>
                      <SelectValue placeholder="按类别筛选" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">全部类别</SelectItem>
                      {data.metadata.categories.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={selectedTopic || 'all'} onValueChange={(val) => setSelectedTopic(val === 'all' ? null : val)}>
                    <SelectTrigger>
                      <SelectValue placeholder="按主题筛选" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">全部主题</SelectItem>
                      {data.metadata.topicClusters.map((topic) => (
                        <SelectItem key={topic} value={topic}>
                          {topic}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between text-sm text-slate-600">
                  <span>找到 {filteredLiterature.length} 篇文献</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleExportCSV}
                    className="gap-2"
                  >
                    <Download className="w-4 h-4" />
                    导出 CSV
                  </Button>
                </div>
              </div>
            </Card>

            {/* Literature List */}
            <div className="space-y-4">
              {filteredLiterature.length === 0 ? (
                <Card className="p-12 text-center border-0 shadow-md bg-white">
                  <p className="text-slate-500">未找到匹配的文献</p>
                </Card>
              ) : (
                filteredLiterature.map((lit) => (
                  <Card
                    key={lit.id}
                    className="p-5 border-0 shadow-sm hover:shadow-md transition-all cursor-pointer bg-white hover:bg-slate-50"
                    onClick={() => {
                      setSelectedLiterature(lit);
                      setIsDialogOpen(true);
                    }}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="secondary" className="text-xs">
                            {lit.id}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {lit.category}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {lit.topicCluster}
                          </Badge>
                        </div>
                        <h3 className="text-lg font-semibold text-slate-900 mb-2 line-clamp-2">
                          {lit.title}
                        </h3>
                        <p className="text-sm text-slate-600 mb-2">
                          {lit.authors} ({lit.year})
                        </p>
                        <p className="text-sm text-slate-700 line-clamp-2">
                          {lit.contribution}
                        </p>
                      </div>
                      <div className="flex-shrink-0 text-right">
                        <p className="text-sm font-semibold text-blue-600 mb-2">
                          {lit.citations}
                        </p>
                        <p className="text-xs text-slate-500 mb-3">{lit.citationSource}</p>
                        {lit.url && (
                          <a
                            href={lit.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 transition-colors"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <ExternalLink className="w-3 h-3" />
                            查看
                          </a>
                        )}
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          {/* Statistics Tab */}
          <TabsContent value="statistics" className="space-y-6">
            {stats && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Category Distribution */}
                  <Card className="p-6 border-0 shadow-md bg-white">
                    <h3 className="text-lg font-semibold text-slate-900 mb-4">
                      按类别分布
                    </h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={stats.categoryCount}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, value }) => `${name}: ${value}`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {stats.categoryCount.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </Card>

                  {/* Topic Distribution */}
                  <Card className="p-6 border-0 shadow-md bg-white md:col-span-2">
                    <h3 className="text-lg font-semibold text-slate-900 mb-4">
                      按主题簇分布
                    </h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={stats.topicCount}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="value" fill="#3b82f6" />
                      </BarChart>
                    </ResponsiveContainer>
                  </Card>
                </div>

                {/* Year Distribution */}
                <Card className="p-6 border-0 shadow-md bg-white">
                  <h3 className="text-lg font-semibold text-slate-900 mb-4">
                    年份分布趋势
                  </h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={stats.yearCount}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="year" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="value" fill="#10b981" />
                    </BarChart>
                  </ResponsiveContainer>
                </Card>
              </>
            )}
          </TabsContent>

          {/* About Tab */}
          <TabsContent value="about">
            <Card className="p-8 border-0 shadow-md bg-white space-y-4">
              <h2 className="text-2xl font-bold text-slate-900">关于本平台</h2>
              <p className="text-slate-700">
                本平台是一个专为"基于行为树的水轮机内膛智能巡检机器人行为逻辑设计与验证"研究而构建的交互式文献库。
              </p>
              <p className="text-slate-700">
                收录了行为树（Behavior Tree, BT）领域的100篇核心文献，涵盖理论基础、工程应用、形式化验证、学习结合等多个维度。
              </p>
              <p className="text-slate-700">
                平台支持多维搜索、筛选、统计分析及导出功能，帮助研究者快速定位相关文献。
              </p>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
                <p className="text-sm text-blue-900">
                  <strong>最后更新：</strong> {data.metadata.lastUpdated}
                </p>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Detail Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          {selectedLiterature && (
            <>
              <DialogHeader>
                <DialogTitle className="text-xl">{selectedLiterature.title}</DialogTitle>
                <DialogDescription>
                  {selectedLiterature.authors} ({selectedLiterature.year})
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-slate-900 mb-2">出版信息</h4>
                  <p className="text-sm text-slate-700">{selectedLiterature.venue}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900 mb-2">核心贡献</h4>
                  <p className="text-sm text-slate-700">{selectedLiterature.contribution}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900 mb-2">推荐精读位置</h4>
                  <p className="text-sm text-slate-700">{selectedLiterature.readingRecommendation}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900 mb-2">标签</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedLiterature.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
                {selectedLiterature.url && (
                  <Button
                    asChild
                    className="w-full gap-2"
                  >
                    <a href={selectedLiterature.url} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-4 h-4" />
                      访问原文
                    </a>
                  </Button>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
