'use client';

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
  ChevronRight,
  CheckCircle2,
} from 'lucide-react';
import { useEffect, useState, useMemo } from 'react';

interface Literature {
  id: string;
  category: string;
  topicCluster: string;
  title: string;
  authors: string;
  year: number;
  publication: string;
  doi: string;
  citations: string;
  citationSource: string;
  contribution: string;
  readingRecommendation: string;
  relatedPapers: string[];
  readingPathLevel: string[];
  keywords: string[];
}

interface ReadingPath {
  name: string;
  description: string;
  estimatedHours: number;
  stages: Array<{
    stage: number;
    title: string;
    description: string;
    papers: string[];
    keyPoints: string[];
  }>;
}

interface LiteratureData {
  metadata: {
    title: string;
    subtitle: string;
    totalCount: number;
    lastUpdated: string;
    categories: string[];
    topicClusters: string[];
    readingPaths: Record<string, ReadingPath>;
  };
  literature: Literature[];
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function Home() {
  const [data, setData] = useState<LiteratureData | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [selectedLiterature, setSelectedLiterature] = useState<Literature | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedReadingPath, setSelectedReadingPath] = useState<string | null>(null);
  const [currentStage, setCurrentStage] = useState<number>(0);

  // Load data from complete literature database
  useEffect(() => {
    fetch('/literature_data_complete.json')
      .then((res) => res.json())
      .then((json) => setData(json))
      .catch((err) => {
        console.error('Failed to load literature data:', err);
        // Fallback to original data
        fetch('/literature_data.json')
          .then((res) => res.json())
          .then((json) => setData(json))
          .catch((err2) => console.error('Failed to load fallback data:', err2));
      });
  }, []);

  // Filter literature
  const filteredLiterature = useMemo(() => {
    if (!data) return [];

    let filtered = data.literature.filter((lit) => {
      const matchesSearch =
        searchQuery === '' ||
        lit.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lit.authors.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lit.contribution.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lit.keywords?.some(k => k.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCategory =
        selectedCategory === null || lit.category === selectedCategory;

      const matchesTopic =
        selectedTopic === null || lit.topicCluster === selectedTopic;

      return matchesSearch && matchesCategory && matchesTopic;
    });

    // Filter by reading path if selected
    if (selectedReadingPath && data.metadata.readingPaths[selectedReadingPath]) {
      const pathData = data.metadata.readingPaths[selectedReadingPath];
      if (pathData.stages[currentStage]) {
        const stageIds = pathData.stages[currentStage].papers;
        filtered = filtered.filter((lit) => stageIds.includes(lit.id));
      }
    }

    return filtered;
  }, [data, searchQuery, selectedCategory, selectedTopic, selectedReadingPath, currentStage]);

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
    if (!filteredLiterature) return;

    const headers = ['ID', '类别', '主题', '题目', '作者', '年份', 'DOI', '引用量', '核心贡献'];
    const rows = filteredLiterature.map((lit) => [
      lit.id,
      lit.category,
      lit.topicCluster,
      lit.title,
      lit.authors,
      lit.year,
      lit.doi,
      lit.citations,
      lit.contribution,
    ]);

    const csv = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `bt_literature_${new Date().toISOString().split('T')[0]}.csv`);
    link.click();
  };

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">加载文献库中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="container py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
                <BookOpen className="w-8 h-8 text-blue-600" />
                行为树（BT）核心文献库
              </h1>
              <p className="text-slate-600 mt-1">{data.metadata.subtitle}</p>
            </div>
            <Badge className="bg-blue-600 text-white text-lg px-4 py-2">
              {data.metadata.totalCount} 核心文献
            </Badge>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-8">
        <Tabs defaultValue="browse" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-white border border-slate-200 p-1">
            <TabsTrigger value="browse" className="flex items-center gap-2">
              <Search className="w-4 h-4" />
              浏览与搜索
            </TabsTrigger>
            <TabsTrigger value="paths" className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              推荐路径
            </TabsTrigger>
            <TabsTrigger value="statistics" className="flex items-center gap-2">
              <Zap className="w-4 h-4" />
              统计分析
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

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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

                  {selectedReadingPath && (
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSelectedReadingPath(null);
                        setCurrentStage(0);
                      }}
                      className="text-red-600 hover:text-red-700"
                    >
                      清除阅读路径
                    </Button>
                  )}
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
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="secondary">{lit.id}</Badge>
                          <Badge variant="outline">{lit.category}</Badge>
                          <Badge variant="outline">{lit.topicCluster}</Badge>
                        </div>
                        <h3 className="text-lg font-semibold text-slate-900 mb-2">{lit.title}</h3>
                        <p className="text-sm text-slate-600 mb-3">{lit.authors} ({lit.year})</p>
                        <p className="text-sm text-slate-700 line-clamp-2">{lit.contribution}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="text-2xl font-bold text-blue-600">{lit.citations}</div>
                        <div className="text-xs text-slate-500">{lit.citationSource}</div>
                        <Button variant="ghost" size="sm" className="mt-2 gap-1">
                          查看 <ExternalLink className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          {/* Reading Paths Tab */}
          <TabsContent value="paths" className="space-y-6">
            {!selectedReadingPath ? (
              <div className="space-y-6">
                <Card className="p-8 border-0 shadow-md bg-gradient-to-r from-blue-50 to-indigo-50">
                  <div className="text-center space-y-4">
                    <h3 className="text-2xl font-bold text-slate-800">选择您的阅读路径</h3>
                    <p className="text-slate-600">根据您的研究水平，我们为您推荐个性化的学习路线</p>
                  </div>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {Object.entries(data.metadata.readingPaths).map(([key, path]) => (
                    <Card key={key} className="p-6 border-0 shadow-md hover:shadow-lg transition-all bg-white">
                      <div className="space-y-4">
                        <div>
                          <h3 className="text-xl font-bold text-slate-900">{path.name}</h3>
                          <p className="text-sm text-slate-600 mt-2">{path.description}</p>
                        </div>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2 text-slate-700">
                            <Zap className="w-4 h-4 text-yellow-500" />
                            <span>{path.estimatedHours}小时学习</span>
                          </div>
                          <div className="flex items-center gap-2 text-slate-700">
                            <CheckCircle2 className="w-4 h-4 text-green-500" />
                            <span>{path.stages.length}个学习阶段</span>
                          </div>
                        </div>
                        <Button
                          onClick={() => {
                            setSelectedReadingPath(key);
                            setCurrentStage(0);
                          }}
                          className="w-full gap-2"
                        >
                          开始学习 <ChevronRight className="w-4 h-4" />
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Path Header */}
                <Card className="p-6 border-0 shadow-md bg-white">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-2xl font-bold text-slate-900">
                        {data.metadata.readingPaths[selectedReadingPath].name}
                      </h3>
                      <p className="text-slate-600 mt-2">
                        {data.metadata.readingPaths[selectedReadingPath].description}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSelectedReadingPath(null);
                        setCurrentStage(0);
                      }}
                    >
                      更换路径
                    </Button>
                  </div>
                </Card>

                {/* Stage Navigation */}
                <Card className="p-6 border-0 shadow-md bg-white">
                  <div className="space-y-4">
                    <h4 className="font-semibold text-slate-900">学习阶段</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {data.metadata.readingPaths[selectedReadingPath].stages.map((stage, idx) => (
                        <Button
                          key={idx}
                          onClick={() => setCurrentStage(idx)}
                          variant={currentStage === idx ? 'default' : 'outline'}
                          className="justify-start text-left h-auto py-3 px-4"
                        >
                          <div className="flex items-start gap-3 w-full">
                            <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">
                              {idx + 1}
                            </div>
                            <div className="flex-1">
                              <div className="font-medium">{stage.title}</div>
                              <div className="text-xs opacity-75">{stage.papers.length}篇文献</div>
                            </div>
                          </div>
                        </Button>
                      ))}
                    </div>
                  </div>
                </Card>

                {/* Current Stage Info */}
                <Card className="p-6 border-0 shadow-md bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-600">
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-lg font-bold text-slate-900">
                        {data.metadata.readingPaths[selectedReadingPath].stages[currentStage].title}
                      </h4>
                      <p className="text-slate-700 mt-2">
                        {data.metadata.readingPaths[selectedReadingPath].stages[currentStage].description}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800 mb-2">关键学习点：</p>
                      <ul className="space-y-2">
                        {data.metadata.readingPaths[selectedReadingPath].stages[currentStage].keyPoints.map((point, idx) => (
                          <li key={idx} className="flex gap-2 text-sm text-slate-700">
                            <span className="text-blue-600 font-bold">•</span>
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </Card>

                {/* Recommended Papers for This Stage */}
                <div className="space-y-4">
                  <h4 className="text-lg font-bold text-slate-900">本阶段推荐文献</h4>
                  {filteredLiterature.length === 0 ? (
                    <Card className="p-8 text-center border-0 shadow-md bg-white">
                      <p className="text-slate-500">暂无推荐文献</p>
                    </Card>
                  ) : (
                    filteredLiterature.map((lit) => (
                      <Card
                        key={lit.id}
                        className="p-4 border-0 shadow-sm hover:shadow-md transition-all cursor-pointer bg-white hover:bg-slate-50"
                        onClick={() => {
                          setSelectedLiterature(lit);
                          setIsDialogOpen(true);
                        }}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant="secondary">{lit.id}</Badge>
                              <Badge variant="outline">{lit.topicCluster}</Badge>
                            </div>
                            <h5 className="font-semibold text-slate-900">{lit.title}</h5>
                            <p className="text-sm text-slate-600 mt-1">{lit.authors} ({lit.year})</p>
                          </div>
                          <Button variant="ghost" size="sm" className="gap-1">
                            查看 <ExternalLink className="w-3 h-3" />
                          </Button>
                        </div>
                      </Card>
                    ))
                  )}
                </div>
              </div>
            )}
          </TabsContent>

          {/* Statistics Tab */}
          <TabsContent value="statistics" className="space-y-6">
            {stats && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="p-6 border-0 shadow-md bg-white">
                    <div className="text-center">
                      <div className="text-4xl font-bold text-blue-600">{data.metadata.totalCount}</div>
                      <p className="text-slate-600 mt-2">核心文献总数</p>
                    </div>
                  </Card>
                  <Card className="p-6 border-0 shadow-md bg-white">
                    <div className="text-center">
                      <div className="text-4xl font-bold text-green-600">{data.metadata.categories.length}</div>
                      <p className="text-slate-600 mt-2">文献类别</p>
                    </div>
                  </Card>
                  <Card className="p-6 border-0 shadow-md bg-white">
                    <div className="text-center">
                      <div className="text-4xl font-bold text-purple-600">{data.metadata.topicClusters.length}</div>
                      <p className="text-slate-600 mt-2">研究主题</p>
                    </div>
                  </Card>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card className="p-6 border-0 shadow-md bg-white">
                    <h3 className="text-lg font-semibold text-slate-900 mb-4">按类别分布</h3>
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
                          {stats.categoryCount.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </Card>

                  <Card className="p-6 border-0 shadow-md bg-white">
                    <h3 className="text-lg font-semibold text-slate-900 mb-4">按主题分布</h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={stats.topicCount}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="value" fill="#3b82f6" />
                      </BarChart>
                    </ResponsiveContainer>
                  </Card>
                </div>

                <Card className="p-6 border-0 shadow-md bg-white">
                  <h3 className="text-lg font-semibold text-slate-900 mb-4">年份分布趋势</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={stats.yearCount}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="year" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="value" fill="#10b981" name="文献数量" />
                    </BarChart>
                  </ResponsiveContainer>
                </Card>
              </>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Detail Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          {selectedLiterature && (
            <>
              <DialogHeader>
                <DialogTitle className="text-xl">{selectedLiterature.title}</DialogTitle>
                <DialogDescription className="text-base">
                  {selectedLiterature.authors} ({selectedLiterature.year})
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <Badge>{selectedLiterature.category}</Badge>
                  <Badge variant="outline">{selectedLiterature.topicCluster}</Badge>
                  {selectedLiterature.keywords?.map((kw) => (
                    <Badge key={kw} variant="secondary">
                      {kw}
                    </Badge>
                  ))}
                </div>

                <div className="space-y-2 text-sm">
                  <div>
                    <p className="font-semibold text-slate-900">出版信息</p>
                    <p className="text-slate-600">{selectedLiterature.publication}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">引用量</p>
                    <p className="text-slate-600">
                      {selectedLiterature.citations} ({selectedLiterature.citationSource})
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">核心贡献</p>
                    <p className="text-slate-600">{selectedLiterature.contribution}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">推荐精读位置</p>
                    <p className="text-slate-600">{selectedLiterature.readingRecommendation}</p>
                  </div>
                </div>

                <div className="flex gap-2 pt-4">
                  <Button
                    onClick={() => window.open(selectedLiterature.doi, '_blank')}
                    className="flex-1 gap-2"
                  >
                    <ExternalLink className="w-4 h-4" />
                    访问文献
                  </Button>
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                    关闭
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
