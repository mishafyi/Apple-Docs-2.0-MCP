import type { MockedFunction } from 'vitest';
import { vi, describe, test, expect, beforeEach } from 'vitest';

import { textOf } from '../../helpers/test-helpers.js';
import { RESULTS } from '../../../src/utils/telemetry.js';

import {
  handleListWWDCVideos,
  handleSearchWWDCContent,
  handleGetWWDCVideo,
  handleGetWWDCCodeExamples,
  handleBrowseWWDCTopics,
  handleFindRelatedWWDCVideos,
  handleListWWDCYears,
} from '../../../src/tools/wwdc/wwdc-handlers';

vi.mock('../../../src/utils/wwdc-data-source', () => ({
  loadGlobalMetadata: vi.fn(),
  loadTopicIndex: vi.fn(),
  loadYearIndex: vi.fn(),
  loadVideoData: vi.fn(),
}));

import {
  loadGlobalMetadata,
  loadTopicIndex,
  loadYearIndex,
  loadVideoData,
} from '../../../src/utils/wwdc-data-source';

const mockLoadGlobalMetadata = loadGlobalMetadata as MockedFunction<typeof loadGlobalMetadata>;
const mockLoadTopicIndex = loadTopicIndex as MockedFunction<typeof loadTopicIndex>;
const mockLoadYearIndex = loadYearIndex as MockedFunction<typeof loadYearIndex>;
const mockLoadVideoData = loadVideoData as MockedFunction<typeof loadVideoData>;

const videoIdToPath = (id: string, year: string = '2025') => `videos/${year}-${id}.json`;

describe('WWDC Handlers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('handleListWWDCVideos', () => {
    const mockMetadata = {
      version: '1.0',
      lastUpdated: '2025-01-01',
      totalVideos: 1266,
      topics: [
        { id: 'swiftui-ui-frameworks', name: 'SwiftUI & UI Frameworks', url: 'https://developer.apple.com/videos/topics/swiftui-ui-frameworks' },
        { id: 'machine-learning-ai', name: 'Machine Learning & AI', url: 'https://developer.apple.com/videos/topics/machine-learning-ai' },
      ],
      years: ['2025', '2024', '2023'],
      statistics: {
        byTopic: {},
        byYear: {},
        videosWithCode: 500,
        videosWithTranscript: 1200,
      },
    };

    const mockVideo = {
      id: '10188',
      url: 'https://developer.apple.com/videos/play/wwdc2025/10188/',
      title: 'Meet the Translation API',
      duration: '15 min',
      topics: ['Machine Learning & AI'],
      hasTranscript: true,
      hasCode: true,
      hasResources: true,
      relatedVideos: [],
      year: '2025',
      resources: {},
    };

    beforeEach(() => {
      mockLoadGlobalMetadata.mockResolvedValue(mockMetadata);
      mockLoadVideoData.mockImplementation((year: string, videoId: string) => {
        if (year === '2025' && videoId === '10188') {
          return Promise.resolve(mockVideo);
        }
        return Promise.reject(new Error('Video not found'));
      });
    });

    test('should list all videos when no filters provided', async () => {
      const mockYearIndex = {
        year: '2025',
        videoCount: 1,
        videos: [{ id: '10188', year: '2025', title: 'Meet the Translation API', topics: ['Machine Learning & AI'], duration: '15 min', hasCode: true, hasTranscript: true, dataFile: 'videos/2025-10188.json', url: 'https://developer.apple.com/videos/play/wwdc2025/10188/' }],
      };

      mockLoadYearIndex.mockResolvedValue(mockYearIndex);

      const result = textOf(await handleListWWDCVideos());

      expect(result).toContain('WWDC Video List');
      expect(result).toContain('Meet the Translation API');
      expect(mockLoadGlobalMetadata).toHaveBeenCalled();
      expect(mockLoadYearIndex).toHaveBeenCalledWith('2025');
      expect((await handleListWWDCVideos())._meta).toEqual({ [RESULTS]: 3 });
    });

    test('should filter videos by year', async () => {
      const mockYearIndex = {
        year: '2025',
        videoCount: 1,
        topics: ['Machine Learning & AI'],
        videos: [{ 
          id: '10188', 
          year: '2025',
          title: 'Meet the Translation API',
          topics: ['Machine Learning & AI'],
          duration: '15 min',
          hasCode: true,
          hasTranscript: true,
          dataFile: 'videos/2025-10188.json' 
        }],
      };

      mockLoadYearIndex.mockResolvedValue(mockYearIndex);

      const result = textOf(await handleListWWDCVideos('2025'));

      expect(result).toContain('WWDC2025');
      expect(result).toContain('Meet the Translation API');
      expect(mockLoadYearIndex).toHaveBeenCalledWith('2025');
      expect(mockLoadYearIndex).toHaveBeenCalledTimes(1);
    });

    test('should filter videos by topic', async () => {
      const mockTopicIndex = {
        topicId: 'machine-learning-ai',
        name: 'Machine Learning & AI',
        videoCount: 1,
        // A topic index lists each session as the year indexes do
        videos: [{ id: '10188', year: '2025', title: 'Meet the Translation API', topics: ['Machine Learning & AI'], duration: '', hasCode: true, hasTranscript: true, dataFile: 'videos/2025-10188.json', url: 'https://developer.apple.com/videos/play/wwdc2025/10188/' }],
      };

      mockLoadTopicIndex.mockResolvedValue(mockTopicIndex);

      const result = textOf(await handleListWWDCVideos(undefined, 'machine-learning-ai'));

      expect(result).toContain('Machine Learning & AI');
      expect(result).toContain('Meet the Translation API');
      expect(mockLoadTopicIndex).toHaveBeenCalledWith('machine-learning-ai');
    });

    test('should filter videos by code availability', async () => {
      const mockYearIndex = {
        year: '2025',
        videoCount: 2,
        videos: [
          { id: '10188', year: '2025', title: 'Meet the Translation API', topics: ['Machine Learning & AI'], duration: '15 min', hasCode: true, hasTranscript: true, dataFile: 'videos/2025-10188.json', url: 'https://developer.apple.com/videos/play/wwdc2025/10188/' },
          { id: '10189', year: '2025', title: 'No Code Video', topics: ['Machine Learning & AI'], duration: '20 min', hasCode: false, hasTranscript: true, dataFile: 'videos/2025-10189.json', url: 'https://developer.apple.com/videos/play/wwdc2025/10189/' },
        ],
      };

      const mockVideoWithCode = { ...mockVideo, hasCode: true };
      const mockVideoWithoutCode = { ...mockVideo, id: '10189', title: 'No Code Video', hasCode: false };

      mockLoadYearIndex.mockResolvedValue(mockYearIndex);
      mockLoadVideoData.mockImplementation((year: string, videoId: string) => {
        if (videoId === '10188') return Promise.resolve(mockVideoWithCode);
        if (videoId === '10189') return Promise.resolve(mockVideoWithoutCode);
        return Promise.reject(new Error('Video not found'));
      });

      const result = textOf(await handleListWWDCVideos('2025', undefined, true));

      expect(result).toContain('Meet the Translation API');
      expect(result).not.toContain('No Code Video');
    });

    test('should handle errors gracefully', async () => {
      mockLoadGlobalMetadata.mockRejectedValue(new Error('Failed to load metadata'));

      await expect(handleListWWDCVideos()).rejects.toThrow('Failed to load metadata');
    });
  });

  describe('handleSearchWWDCContent', () => {
    const mockSearchVideo = {
      id: '10188',
      url: 'https://developer.apple.com/videos/play/wwdc2025/10188/',
      title: 'Meet the Translation API',
      description: 'Discover how you can translate text across different languages',
      duration: '15 min',
      topics: ['Machine Learning & AI'],
      hasTranscript: true,
      hasCode: true,
      hasResources: true,
      transcript: {
        segments: [
          { timestamp: '00:00', text: 'Welcome to Meet the Translation API' },
          { timestamp: '00:30', text: 'Today we will explore async await patterns' },
        ],
      },
      codeExamples: [
        {
          language: 'swift',
          platform: 'iOS',
          title: 'Basic Translation',
          code: 'let translation = await translator.translate("Hello")',
        },
      ],
      year: '2025',
      relatedVideos: [],
      resources: {},
    };

    beforeEach(() => {
      mockLoadGlobalMetadata.mockResolvedValue({
        version: '1.0',
        lastUpdated: '2025-01-01',
        totalVideos: 1266,
        topics: [],
        years: ['2025', '2024'],
        statistics: {
          byTopic: {
            'swiftui-ui-frameworks': 50,
            'machine-learning-ai': 30,
          },
          byYear: {},
          videosWithCode: 500,
          videosWithTranscript: 1200,
        },
      });

      mockLoadYearIndex.mockResolvedValue({
        year: '2025',
        videoCount: 1,
        topics: ['Machine Learning & AI'],
        videos: [{ 
          id: '10188', 
          year: '2025',
          title: 'Meet the Translation API',
          topics: ['Machine Learning & AI'],
          duration: '15 min',
          hasCode: true,
          hasTranscript: true,
          dataFile: 'videos/2025-10188.json' 
        }],
      });

      mockLoadVideoData.mockResolvedValue(mockSearchVideo);
      mockLoadVideoData.mockImplementation((year: string, videoId: string) => {
        if (videoId === '10188') return Promise.resolve(mockSearchVideo);
        return Promise.reject(new Error('Video not found'));
      });
    });

    test('should search in transcripts', async () => {
      const result = textOf(await handleSearchWWDCContent('async await', 'transcript'));

      expect(result).toContain('WWDC Content Search Results');
      expect(result).toContain('Meet the Translation API');
      expect(result).toContain('async await patterns');
      expect(mockLoadVideoData).toHaveBeenCalled();
    });

    test('should search in code examples', async () => {
      const result = textOf(await handleSearchWWDCContent('translator', 'code'));

      expect(result).toContain('WWDC Content Search Results');
      expect(result).toContain('Basic Translation\n```swift');
      expect(result).toContain('translator.translate');
    });

    test('finds either of several texts split at |, and takes || as code', async () => {
      expect(textOf(await handleSearchWWDCContent('nonexistent|translator', 'code'))).toContain('**Code**');
      expect(textOf(await handleSearchWWDCContent('nonexistent || translator', 'code'))).not.toContain('**Code**');
    });

    test('should search in both transcript and code', async () => {
      const result = textOf(await handleSearchWWDCContent('translate', 'both'));

      expect(result).toContain('Meet the Translation API');
      expect(result).toContain('translator.translate');
    });

    test('should filter by year', async () => {
      const result = textOf(await handleSearchWWDCContent('translate', 'both', '2025'));

      expect(result).toContain('Meet the Translation API');
      expect(mockLoadYearIndex).toHaveBeenCalledWith('2025');
      expect(mockLoadYearIndex).toHaveBeenCalledTimes(1);
    });

    test('should handle no results', async () => {
      const result = textOf(await handleSearchWWDCContent('nonexistent', 'both'));

      expect(result).toContain('No content found');
      expect((await handleSearchWWDCContent('nonexistent', 'both'))._meta).toEqual({ [RESULTS]: 0 });
    });

    test('should handle errors gracefully', async () => {
      mockLoadGlobalMetadata.mockRejectedValue(new Error('Search failed'));

      await expect(handleSearchWWDCContent('test')).rejects.toThrow('Search failed');
    });
  });

  describe('handleGetWWDCVideo', () => {
    const mockFullVideo = {
      id: '10188',
      url: 'https://developer.apple.com/videos/play/wwdc2025/10188/',
      title: 'Meet the Translation API',
      duration: '15 min',
      topics: ['Machine Learning & AI'],
      hasTranscript: true,
      hasCode: true,
      hasResources: true,
      transcript: {
        segments: [
          { timestamp: '00:00', text: 'Welcome to the session' },
          { timestamp: '00:30', text: 'Let us begin' },
        ],
      },
      codeExamples: [
        {
          language: 'swift',
          platform: 'iOS',
          title: 'Example Code',
          code: 'let example = "code"',
        },
      ],
      resources: {
        resourceLinks: [
          { title: 'Download Sample', url: 'https://example.com/sample' },
        ],
      },
      relatedVideos: [
        { id: '10189', year: '2025', title: 'Related Video 1', url: 'https://example.com/10189' },
        { id: '10190', year: '2025', title: 'Related Video 2', url: 'https://example.com/10190' },
      ],
      year: '2025',
    };

    beforeEach(() => {
      mockLoadVideoData.mockResolvedValue(mockFullVideo);
    });

    test('should get full video details with transcript and code', async () => {
      const result = await handleGetWWDCVideo('2025', '10188');

      expect(result).toContain('Meet the Translation API');
      expect(result).toContain('Welcome to the session');
      expect(result).toContain('Example Code');
      expect(result).toContain('Download Sample');
      expect(mockLoadVideoData).toHaveBeenCalledWith('2025', '10188');
    });

    test('should exclude transcript when requested', async () => {
      const result = await handleGetWWDCVideo('2025', '10188', false, true);

      expect(result).toContain('Meet the Translation API');
      expect(result).not.toContain('Welcome to the session');
      expect(result).toContain('Example Code');
    });

    test('should exclude code when requested', async () => {
      const result = await handleGetWWDCVideo('2025', '10188', true, false);

      expect(result).toContain('Meet the Translation API');
      expect(result).toContain('Welcome to the session');
      expect(result).not.toContain('Example Code');
    });

    test('should handle missing video', async () => {
      mockLoadVideoData.mockRejectedValue(new Error('Video not found'));

      await expect(handleGetWWDCVideo('2025', '99999')).rejects.toThrow('Video not found');
    });
  });

  describe('handleGetWWDCCodeExamples', () => {
    const mockVideosWithCode = [
      {
        id: '10188',
        url: 'https://developer.apple.com/videos/play/wwdc2025/10188/',
        title: 'SwiftUI Animations',
        year: '2025',
        duration: '30 min',
        topics: ['SwiftUI & UI Frameworks'],
        hasTranscript: true,
        hasCode: true,
        resources: {},
        codeExamples: [
          {
            language: 'swift',
            platform: 'iOS',
            title: 'Animation Example',
            code: 'import SwiftUI\n\nwithAnimation { state.toggle() }',
          },
        ],
      },
      {
        id: '10189',
        url: 'https://developer.apple.com/videos/play/wwdc2025/10189/',
        title: 'UIKit Updates',
        year: '2025',
        duration: '25 min',
        topics: ['UIKit'],
        hasTranscript: true,
        hasCode: true,
        resources: {},
        codeExamples: [
          {
            language: 'swift',
            platform: 'iOS',
            title: 'UIKit Example',
            code: 'let view = UIView()',
          },
        ],
      },
    ];

    beforeEach(() => {
      mockLoadGlobalMetadata.mockResolvedValue({
        version: '1.0',
        lastUpdated: '2025-01-01',
        totalVideos: 1266,
        topics: [],
        years: ['2025'],
        statistics: {
          byTopic: {
            'swiftui-ui-frameworks': 50,
            'machine-learning-ai': 30,
          },
          byYear: {},
          videosWithCode: 500,
          videosWithTranscript: 1200,
        },
      });

      mockLoadYearIndex.mockResolvedValue({
        year: '2025',
        videoCount: 2,
        topics: ['SwiftUI & UI Frameworks', 'UIKit'],
        videos: [
          { id: '10188', year: '2025', title: 'SwiftUI Animations', topics: ['SwiftUI & UI Frameworks'], duration: '30 min', hasCode: true, hasTranscript: true, dataFile: 'videos/2025-10188.json', url: 'https://developer.apple.com/videos/play/wwdc2025/10188/' },
          { id: '10189', year: '2025', title: 'UIKit Updates', topics: ['UIKit'], duration: '25 min', hasCode: true, hasTranscript: true, dataFile: 'videos/2025-10189.json', url: 'https://developer.apple.com/videos/play/wwdc2025/10189/' },
        ],
      });

      mockLoadVideoData.mockImplementation((year: string, videoId: string) => {
        const video = mockVideosWithCode.find(v => v.id === videoId);
        if (video) {
          return Promise.resolve(video as any);
        }
        return Promise.reject(new Error('Video not found'));
      });
    });

    test('should get all code examples', async () => {
      const result = textOf(await handleGetWWDCCodeExamples());

      expect(result).toContain('WWDC Code Examples');
      expect(result).toContain('Animation Example');
      expect(result).toContain('UIKit Example');
    });

    test('should filter by framework', async () => {
      const result = textOf(await handleGetWWDCCodeExamples('SwiftUI'));

      expect(result).toContain('Animation Example');
      expect(result).not.toContain('UIKit Example');
    });

    test('should handle no code examples', async () => {
      const videosWithoutCode = mockVideosWithCode.map(v => ({
        ...v,
        codeExamples: [],
      }));
      
      mockLoadVideoData.mockImplementation((year: string, videoId: string) => {
        const video = videosWithoutCode.find(v => v.id === videoId);
        if (video) {
          return Promise.resolve(video as any);
        }
        return Promise.reject(new Error('Video not found'));
      });

      const result = textOf(await handleGetWWDCCodeExamples());

      expect(result).toContain('No code examples found');
    });
  });

  describe('handleBrowseWWDCTopics', () => {
    const mockTopics = [
      {
        topicId: 'swiftui-ui-frameworks',
        name: 'SwiftUI & UI Frameworks',
        videoCount: 50,
        videos: [
          { 
            id: '10188', 
            year: '2025', 
            title: 'SwiftUI Animations',
            topics: ['SwiftUI & UI Frameworks'],
            duration: '20 min',
            hasCode: true,
            hasTranscript: true,
            url: 'https://developer.apple.com/videos/play/wwdc2025/10188/',
            dataFile: 'videos/2025-10188.json' 
          },
        ],
      },
      {
        topicId: 'machine-learning-ai',
        name: 'Machine Learning & AI',
        videoCount: 30,
        videos: [],
      },
    ];

    beforeEach(() => {
      mockLoadGlobalMetadata.mockResolvedValue({
        version: '1.0',
        lastUpdated: '2025-01-01',
        totalVideos: 1266,
        topics: mockTopics.map(t => ({
          id: t.topicId,
          name: t.name,
          url: `https://developer.apple.com/videos/topics/${t.topicId}`,
        })),
        years: ['2025'],
        statistics: {
          byTopic: {
            'swiftui-ui-frameworks': 50,
            'machine-learning-ai': 30,
          },
          byYear: {},
          videosWithCode: 500,
          videosWithTranscript: 1200,
        },
      });

      mockLoadTopicIndex.mockImplementation((topicId) => {
        const topic = mockTopics.find(t => t.topicId === topicId);
        return Promise.resolve(topic as any);
      });

      const mockTranscriptVideo = {
        id: '10188',
        url: 'https://developer.apple.com/videos/play/wwdc2025/10188/',
        title: 'SwiftUI Animations',
        year: '2025',
        topics: ['SwiftUI & UI Frameworks'],
        duration: '20 min',
        hasTranscript: true,
        hasCode: true,
        resources: {},
      };

      mockLoadVideoData.mockImplementation((year: string, videoId: string) => {
        if (videoId === '10188') return Promise.resolve(mockTranscriptVideo);
        return Promise.reject(new Error('Video not found'));
      });
    });

    test('should list all topics when no topicId provided', async () => {
      const result = await handleBrowseWWDCTopics();

      expect(result).toContain('WWDC Topics');
      expect(result).toContain('SwiftUI & UI Frameworks');
      expect(result).toContain('Machine Learning & AI');
      expect(result).toContain('**Videos:** 50');
      expect(result).toContain('**Videos:** 30');
    });

    test('should show specific topic with videos', async () => {
      const result = await handleBrowseWWDCTopics('swiftui-ui-frameworks');

      expect(result).toContain('SwiftUI & UI Frameworks');
      expect(result).toContain('SwiftUI Animations');
      expect(mockLoadTopicIndex).toHaveBeenCalledWith('swiftui-ui-frameworks');
    });

    test('should exclude videos when requested', async () => {
      const result = await handleBrowseWWDCTopics('swiftui-ui-frameworks', false);

      expect(result).toContain('SwiftUI & UI Frameworks');
      expect(result).not.toContain('SwiftUI Animations');
    });

    test('should handle topic not found', async () => {
      const result = await handleBrowseWWDCTopics('invalid-topic');

      expect(result).toContain('Topic "invalid-topic" not found');
      expect(result).toContain('Available topics:');
    });
  });

  describe('handleFindRelatedWWDCVideos', () => {
    const mockSourceVideo = {
      id: '10188',
      title: 'SwiftUI Basics',
      year: '2025',
      url: 'https://developer.apple.com/videos/play/wwdc2025/10188/',
      duration: '30 min',
      topics: ['SwiftUI & UI Frameworks'],
      relatedVideos: [
        { id: '10189', year: '2025', title: 'Advanced SwiftUI', url: 'https://example.com/10189' },
        { id: '10190', year: '2024', title: 'SwiftUI Performance', url: 'https://example.com/10190' },
      ],
      hasTranscript: true,
      hasCode: true,
      resources: {},
    };

    const mockRelatedVideos = [
      {
        id: '10189',
        title: 'Advanced SwiftUI',
        year: '2025',
        url: 'https://developer.apple.com/videos/play/wwdc2025/10189/',
        duration: '25 min',
        topics: ['SwiftUI & UI Frameworks'],
        hasTranscript: true,
        hasCode: true,
        resources: {},
      },
      {
        id: '10190',
        title: 'SwiftUI Performance',
        year: '2024',
        url: 'https://developer.apple.com/videos/play/wwdc2024/10190/',
        duration: '20 min',
        topics: ['SwiftUI & UI Frameworks', 'Performance'],
        hasTranscript: true,
        hasCode: false,
        resources: {},
      },
    ];

    beforeEach(() => {
      mockLoadVideoData.mockImplementation((year: string, videoId: string) => {
        if (videoId === '10188') return Promise.resolve(mockSourceVideo as any);
        const video = mockRelatedVideos.find(v => v.id === videoId);
        if (video) return Promise.resolve(video as any);
        return Promise.reject(new Error('Video not found'));
      });
      // The years its sessions come from, each session in its year's index
      mockLoadGlobalMetadata.mockResolvedValue({ version: '1.0', lastUpdated: '2025-01-01', totalVideos: 3, topics: [], years: ['2025', '2024'],
        statistics: { byTopic: {}, byYear: {}, videosWithCode: 2, videosWithTranscript: 3 } });
      mockLoadYearIndex.mockImplementation((year: string) => Promise.resolve({
        year, videoCount: 0, topics: [],
        videos: [mockSourceVideo, ...mockRelatedVideos].filter(v => v.year === year).map(v => ({ ...v, dataFile: `videos/${v.year}-${v.id}.json` })),
      } as any));
    });

    test('should find explicitly related videos', async () => {
      const result = await handleFindRelatedWWDCVideos('10188', '2025');

      expect(result).toContain('Related Videos for "SwiftUI Basics"');
      expect(result).toContain('## Related Videos');
      expect(result).toContain('Advanced SwiftUI');
      expect(result).toContain('SwiftUI Performance');
    });

    test('should handle video not found', async () => {
      mockLoadVideoData.mockRejectedValue(new Error('Video not found'));

      await expect(handleFindRelatedWWDCVideos('99999', '2025')).rejects.toThrow('Video not found');
    });
  });

  describe('handleListWWDCYears', () => {
    test('lists each year with its sessions, and how many have code and transcripts', async () => {
      mockLoadGlobalMetadata.mockResolvedValue({
        version: '2.0', lastUpdated: '2026-10-05', totalVideos: 3, topics: [], years: ['2026', '2025'],
        statistics: { byTopic: {}, byYear: { 2026: 2, 2025: 1 }, videosWithCode: 1, videosWithTranscript: 3 },
      });

      const result = await handleListWWDCYears();

      expect(result).toContain('**2026**: 2 videos');
      expect(result).toContain('**Videos with Code:** 1');
      expect(result).not.toContain('Resources');
    });
  });
});
