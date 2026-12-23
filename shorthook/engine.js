/* ShortHook Studio — content engine (0-cost, 100% browser-local template / rule engine)
 * Generates: 5 hooks (3-second), 65s+ complete script (6 beats), SRT captions,
 * long-form chapters, hashtags, search tags, pinned comment A/B, plus optional BYOK LLM call.
 * Exposes: window.SH
 */
(function (root) {
  'use strict';

  const VERSION = '1.0.0';
  const HOOK_TYPES = ['question', 'shock', 'curiosity', 'warning', 'confession'];

  /* ------------------------------------------------------------------ labels */
  const LABELS = {
    ko: {
      hook: '3초 훅', setup: '배경 제시', tension: '긴장 만들기', twist: '반전 포인트',
      deep: '디테일 확장', payoff: '핵심 정리', cta: '마무리 · 구독 유도',
      hint: {
        hook: '첫 3초에 시선을 붙잡는 한 문장',
        setup: '누가 · 언제 · 어디서인지 1문장으로 못 박기',
        tension: '핵심 사실 1~2개(날짜 · 장소 · 숫자)를 끼워 넣는 자리',
        twist: '모두가 믿던 전제를 뒤집는 문장',
        deep: '길이를 늘릴 때 쓰는 보충 구간 (90초 목표)',
        payoff: '결론 1문장 + 여운',
        cta: '댓글 질문 1개 + 구독 유도'
      },
      hookOnair: '3초 훅 자막',
      hookBroll: '대표 컷 · 큰 자막 · 빠른 컷 전환 (얼굴 없이도 OK)'
    },
    en: {
      hook: '3-Second Hook', setup: 'Set the Scene', tension: 'Build Tension', twist: 'The Twist',
      deep: 'Deep Dive', payoff: 'The Takeaway', cta: 'Wrap-up · Subscribe',
      hint: {
        hook: 'One line that stops the scroll in the first 3 seconds',
        setup: 'Pin down who / when / where in one sentence',
        tension: 'Slot in your 1-2 core facts (date, place, number)',
        twist: 'Flip the assumption everyone believed',
        deep: 'Extra beat used for the 90-second target',
        payoff: 'One-line conclusion + aftertaste',
        cta: 'One comment question + subscribe nudge'
      },
      hookOnair: '3-sec hook caption',
      hookBroll: 'Hero shot · big caption · fast cuts (works faceless)'
    }
  };

  /* ------------------------------------------------------------------ genres */
  const GENRE_LIST = [
    { id: 'mystery', icon: '🕯️' },
    { id: 'history', icon: '🏛️' },
    { id: 'horror', icon: '👁️' },
    { id: 'tips', icon: '💡' },
    { id: 'review', icon: '🛍️' },
    { id: 'brain', icon: '🧠' }
  ];

  /* ------------------------------------------------------------------ content */
  const CONTENT = {
    /* ============================================================ MYSTERY */
    mystery: {
      ko: {
        name: '미스터리·실화',
        examples: ['1978년 사라진 우편배달부'],
        hashtags: '#미스터리 #실화 #미제사건 #썰',
        tags: ['미스터리', '실화', '미제사건', '썰', '사건', '다큐', '소름', '궁금증', '미스터리썰'],
        pin: [
          '여러분은 {T}에 대해 어떻게 생각하세요? A) 믿는다  B) 반반  C) 말도 안 된다 — 댓글로 골라주세요!',
          '다음 편에서 더 다뤘으면 하는 부분이 있나요? 1번 아니면 2번, 댓글로 알려주세요!'
        ],
        hooks: [
          '{T}, 그냥 지나치기엔 뭔가 이상하지 않나요?',
          '{T} — 대부분은 반대로 알고 있습니다.',
          '{T} 이야기, 3초만 참아보세요. 마지막 문장이 소름입니다.',
          '{T} 관련 이야기, 밤에 혼자 보지 마세요.',
          '솔직히 저는 {T}, 처음엔 반신반의했습니다.'
        ],
        beats: {
          setup: {
            onair: ['여기서 시작됩니다', '그냥 넘긴 일이 아니다'],
            broll: '어두운 거리 · 오래된 사진 · 흑백 클로즈업',
            lines: [
              '오늘 다룰 이야기는 {T}입니다. 많은 사람이 그냥 지나쳤지만, 자세히 들여다보면 이야기는 완전히 달라집니다.',
              '지금부터 이야기를 시작합니다. 주제는 {T}입니다. 처음엔 아무도 이 일을 진지하게 보지 않았습니다.',
              '{T}. 한 줄로 줄이면 이렇습니다. 그런데 이 한 줄 안에, 설명되지 않는 구멍이 하나 있습니다.'
            ]
          },
          tension: {
            onair: ['우연이 아니다', '어긋난 지점'],
            broll: '메모 · 지도 · 시계 클로즈업 · 느린 줌인',
            lines: [
              '처음에는 우연이라고 생각했습니다. 그런데 시간이 지날수록 작은 불일치가 하나씩 쌓입니다. 같은 패턴, 같은 시각, 같은 침묵. 우연치고는 너무 집요합니다.',
              '이야기의 시작은 평범했습니다. 그런데 중간에서 무언가가 어긋납니다. 누군가 분명히 알고 있으면서, 아무도 말하지 않은 것 같은 공백이 생깁니다.',
              '여기서 가장 중요한 질문을 던져보겠습니다. 왜 이 일은 그때 아무도 해결하지 못했을까요? 답은 생각보다 훨씬 단순한 곳에 있습니다.'
            ]
          },
          twist: {
            onair: ['반전', '단 한 사람'],
            broll: '뒤집히는 화면 전환 · 클로즈업',
            lines: [
              '그런데 반전은 여기서 나옵니다. 사람들이 당연하다고 믿었던 전제가, 사실은 완전히 뒤집힙니다. 그 순간부터 앞의 모든 장면이 다시 읽힙니다.',
              '핵심은 이겁니다. 모두가 같은 방향을 보고 있을 때, 단 한 사람만 반대쪽을 보고 있었습니다. 그리고 그 한 사람의 기록이 남아 있었습니다.',
              '문제는 사건 자체가 아니었습니다. 사건이 끝난 뒤에 벌어진 일들이 진짜였습니다. 이 부분은 잠깐 멈춰서 다시 봐야 합니다.'
            ]
          },
          deep: {
            onair: ['여기서 한 가지 더', '빈칸을 채우는 건 여러분'],
            broll: '재구성 그래픽 · 타임라인 애니메이션',
            lines: [
              '여기서 한 가지 더 짚고 갑니다. 이 이야기가 오래 회자되는 이유는, 결말이 깔끔하지 않기 때문입니다. 누군가는 알고 있고, 누군가는 끝까지 모른 채로 남았습니다. 그 사이의 빈칸을, 지금 여러분이 채우고 있는 겁니다.'
            ]
          },
          payoff: {
            onair: ['아직 끝나지 않았다', '한 줄로 이어진다'],
            broll: '글귀 자막 · 천천히 어두워지는 화면',
            lines: [
              '정리하면 이렇습니다. 우연처럼 보였던 것들이 한 줄로 이어지고, 그 끝에 숨겨져 있던 진실이 드러납니다. 우리가 알던 설명은, 이제 통하지 않습니다.',
              '결국 이 이야기가 남기는 건 하나입니다. 우리는 보고 싶은 것만 본다는 사실. 그리고 그 너머에, 아직 아무도 설명하지 못한 무언가가 있습니다.',
              '그래서 {T:은/는} 단순한 사건이 아닙니다. 그날 이후로도 이어지고 있는, 아직 끝나지 않은 이야기입니다.'
            ]
          },
          cta: {
            onair: ['구독 · 다음 편 예고', '댓글로 의견 주세요'],
            broll: '구독 버튼 애니메이션 · 채널 로고',
            lines: [
              '여기까지가 오늘의 이야기입니다. 다음 편은 더 소름 돋습니다. 구독과 좋아요 한 번만 눌러주시면, 놓치지 않고 받아보실 수 있습니다.',
              '여러분은 어떻게 생각하시나요? 의견은 댓글에 남겨주세요. 다음 이야기는 오늘 밤에 올라옵니다. 구독해 두시면 바로 보실 수 있습니다.',
              '이 이야기가 소름 돋았다면, 좋아요 한 번이 다음 편을 만듭니다. 댓글에 “다음”이라고 남겨주시면, 이어지는 편에서 바로 뵙겠습니다.'
            ]
          }
        }
      },
      en: {
        name: 'Mystery · True Story',
        examples: ['The letter that arrived 40 years late'],
        hashtags: '#mystery #truestory #unsolved #storytime',
        tags: ['mystery', 'true story', 'unsolved', 'creepy story', 'storytime', 'documentary', 'cold case'],
        pin: [
          'What do you think really happened with {T}? A) I believe it  B) Not sure  C) No way — pick one below!',
          'What should this series cover next? Comment 1 or 2!'
        ],
        hooks: [
          '{T} — ever wonder why nobody talks about it?',
          '{T}: most people have it backwards.',
          'Wait three seconds before you scroll. The ending of {T} will get you.',
          'Do not watch this {T} story alone at night.',
          'Honestly, I did not believe {T} at first either.'
        ],
        beats: {
          setup: {
            onair: ['It starts here', 'More than a coincidence'],
            broll: 'Dark street · old photo · black-and-white close-up',
            lines: [
              'Today\'s story is {T}. Most people walk right past it, but the closer you look, the stranger it gets.',
              'Let us start from the beginning. The topic is {T}. At first, nobody took it seriously.'
            ]
          },
          tension: {
            onair: ['Too consistent', 'Where it broke'],
            broll: 'Notes · map · clock close-up · slow zoom-in',
            lines: [
              'At first, everyone called it a coincidence. Then the small details started to line up. The same pattern, the same hour, the same silence. Too consistent to be chance.',
              'It started as an ordinary story. Then something went off in the middle. A gap that makes it feel like someone knew, and nobody said a word.'
            ]
          },
          twist: {
            onair: ['The twist', 'One person looked back'],
            broll: 'Screen flip transition · close-up',
            lines: [
              'Here is the twist. The one thing everyone assumed was true gets flipped completely. From that moment on, every earlier scene reads differently.',
              'Here is the point. While everyone looked one way, one person was looking the other way. And that person left a record behind.'
            ]
          },
          deep: {
            onair: ['One more thing', 'You fill the gap'],
            broll: 'Reconstruction graphic · timeline animation',
            lines: [
              'One more thing. This story keeps coming back because the ending is not clean. Someone knew, and someone never found out. You are filling that gap right now.'
            ]
          },
          payoff: {
            onair: ['Not over yet', 'All one line'],
            broll: 'Text card · slow fade to dark',
            lines: [
              'So here is the summary. Small coincidences connect into one line, and at the end, the hidden truth finally shows up. The old explanation does not work anymore.',
              'In the end, this story leaves one thing: we only see what we want to see. And just beyond that, something nobody has explained yet.'
            ]
          },
          cta: {
            onair: ['Subscribe · next story', 'Tell me below'],
            broll: 'Subscribe button animation · channel logo',
            lines: [
              'That is today\'s story. The next one is even creepier. Subscribe and like so you do not miss it.',
              'What do you think happened? Tell me in the comments. The next story drops tonight. Subscribe and it is yours.'
            ]
          }
        }
      }
    },

    /* ============================================================ HISTORY */
    history: {
      ko: {
        name: '역사 비화',
        examples: ['세계 최초의 파업'],
        hashtags: '#역사 #역사이야기 #세계사 #비화',
        tags: ['역사', '역사이야기', '세계사', '한국사', '비화', '옛날이야기', '교양', '지식', '썰'],
        pin: [
          '여러분이 생각하는 가장 놀라운 역사의 순간은 언제인가요? 댓글로 알려주세요!',
          '이 이야기를 교과서에 넣어야 할까요? A) 넣어야 한다  B) 지금도 충분하다 — 투표해 주세요!'
        ],
        hooks: [
          '{T}, 교과서에는 나오지 않는 이야기입니다.',
          '{T}… 사실 이게 진짜 이유였다고 합니다.',
          '{T} 이야기, 3초만 참아보세요. 교과서가 틀렸습니다.',
          '역사 시간에 배운 {T}, 절반만 아시는 겁니다.',
          '솔직히 저는 {T}, 처음엔 믿지 않았습니다.'
        ],
        beats: {
          setup: {
            onair: ['교과서 밖의 이야기', '이름만 들어봤다면'],
            broll: '낡은 지도 · 양피지 질감 · 역사 그림 클로즈업',
            lines: [
              '오늘의 주제는 {T}입니다. 우리가 알고 있던 것과, 실제로 벌어진 일 사이에는 아주 큰 간격이 있습니다.',
              '지금부터 {T}에 얽힌 이야기를 꺼내보겠습니다. 대부분은 이름만 들어봤지만, 그 안을 들여다본 사람은 많지 않습니다.',
              '{T}. 단 한 줄의 기록에서 시작된 이야기입니다. 그런데 그 기록 뒤에, 누구도 말하지 않은 장면이 숨어 있습니다.'
            ]
          },
          tension: {
            onair: ['그때도 사람이었다', '침묵의 대가'],
            broll: '고문서 클로즈업 · 촛불 · 느린 팬',
            lines: [
              '그때 사람들도 지금과 다르지 않았습니다. 먹고살기 바빴고, 권력자 앞에서는 말을 아꼈습니다. 그런데 바로 그 침묵 속에서, 기록이 남기지 않은 일들이 벌어집니다.',
              '상황은 단순했습니다. 한쪽은 지키고 싶었고, 다른 쪽은 바꾸고 싶었습니다. 그 사이에서 평범한 사람들이 가장 큰 대가를 치렀습니다.',
              '여기서 잠깐, 숫자를 하나만 보겠습니다. 사료마다 조금씩 다르지만, 이 사건의 규모는 당시 사람들에게 상상조차 어려운 수준이었습니다.'
            ]
          },
          twist: {
            onair: ['진짜 반전', '숨겨진 장면'],
            broll: '지도 위 이동선 · 붓글씨 자막',
            lines: [
              '그런데 진짜 반전은 따로 있습니다. 우리가 영웅으로 기억하는 인물이, 사실은 이 일을 가장 반대했던 사람이었다는 기록이 남아 있습니다.',
              '핵심은 이겁니다. 이 사건은 승리나 패배로 끝나지 않았습니다. 결과보다 오래 남은 건, 사람들이 그날 배운 하나의 규칙이었습니다.',
              '그리고 여기, 대부분이 놓치는 장면이 있습니다. 같은 날 같은 장소에서, 누군가는 조용히 무언가를 숨겼습니다. 그게 오늘날까지 이어졌습니다.'
            ]
          },
          deep: {
            onair: ['기록되지 않은 이름들', '숫자가 증언한다'],
            broll: '인구·물가 그래프 · 지도 하이라이트',
            lines: [
              '여기서 한 가지 더. 이 사건은 기록으로 남아 있지만, 기록되지 않은 사람들의 이름은 아무도 모릅니다. 그런데 통계와 인구, 물가 같은 숫자들이 그 빈자리를 조용히 증언하고 있습니다.'
            ]
          },
          payoff: {
            onair: ['오늘의 우리도 그 위에', '왜 그랬을까'],
            broll: '타임라인 · 오늘날 거리 장면',
            lines: [
              '정리하면 이렇습니다. {T:은/는} 한 번의 사건이 아니라, 그 뒤로 이어진 수백 년의 습관을 만들었습니다. 오늘의 우리도 그 습관 위에 서 있습니다.',
              '결국 역사가 알려주는 건 하나입니다. 같은 조건만 주어지면, 사람은 또 같은 선택을 한다는 것. 그래서 이 이야기는 남의 옛일이 아닙니다.',
              '그래서 {T}, 이제는 이름만 외울 필요가 없습니다. 왜 그랬는지 한 번만 이해하면, 보이는 게 달라집니다.'
            ]
          },
          cta: {
            onair: ['다음 편 예고', '구독 · 좋아요'],
            broll: '구독 버튼 애니메이션 · 채널 로고',
            lines: [
              '여기까지가 오늘의 역사 이야기입니다. 다음 편은 더 묵직합니다. 구독과 좋아요 한 번만 눌러주시면, 놓치지 않고 받아보실 수 있습니다.',
              '여러분은 그때의 선택이 옳았다고 생각하시나요? 의견은 댓글로 남겨주세요. 다음 이야기에서 또 뵙겠습니다.',
              '역사는 반복된다고들 합니다. 그 반복을 먼저 보는 사람이 됩시다. 좋아요와 구독, 부탁드립니다.'
            ]
          }
        }
      },
      en: {
        name: 'History Uncovered',
        examples: ['The world\'s first strike'],
        hashtags: '#history #historyfacts #worldhistory #storytime',
        tags: ['history', 'history facts', 'world history', 'ancient history', 'did you know', 'education'],
        pin: [
          'What is the most surprising moment in history to you? Comment below!',
          'Does this belong in a textbook? A) Yes  B) It is fine as is — vote below!'
        ],
        hooks: [
          '{T} — the part your textbook left out.',
          '{T}… this might be the real reason.',
          'Wait three seconds. Everything you learned about {T} is only half the story.',
          'You have heard of {T}. But you have barely heard the story.',
          'Honestly, I did not believe {T} at first.'
        ],
        beats: {
          setup: {
            onair: ['Outside the textbook', 'You only know the name'],
            broll: 'Old map · parchment texture · historical painting close-up',
            lines: [
              'Today\'s topic is {T}. Between what we were taught and what actually happened, there is a very big gap.',
              'Let us dig into the story behind {T}. Most people know the name. Almost nobody looks inside.'
            ]
          },
          tension: {
            onair: ['People were people', 'The price of silence'],
            broll: 'Old document close-up · candle · slow pan',
            lines: [
              'People back then were not so different from us. They worked to eat, and they kept quiet around power. And right inside that silence, things happened that never made it into the record.',
              'The situation was simple. One side wanted to keep things as they were, the other wanted change. In between, ordinary people paid the highest price.'
            ]
          },
          twist: {
            onair: ['The real twist', 'The hidden scene'],
            broll: 'Moving line on map · brush lettering',
            lines: [
              'But here is the real twist. There is a record suggesting that the hero we remember actually opposed this the most.',
              'Here is the point. This event did not end with a win or a loss. What lasted longer than the result was one rule people learned that day.'
            ]
          },
          deep: {
            onair: ['The unrecorded names', 'Numbers testify'],
            broll: 'Population and price graph · map highlight',
            lines: [
              'One more thing. The event is in the records, but the names of the unrecorded are gone. Yet numbers — population, prices, trade — quietly testify to the gap.'
            ]
          },
          payoff: {
            onair: ['We still stand on it', 'Why did they do it?'],
            broll: 'Timeline · modern street shot',
            lines: [
              'To sum up: {T} was not just a single event. It built a habit that lasted for centuries. And we still stand on it today.',
              'In the end, history teaches one thing: given the same conditions, people make the same choice again. So this is not just somebody else\'s old story.'
            ]
          },
          cta: {
            onair: ['Next episode', 'Subscribe · like'],
            broll: 'Subscribe button animation · channel logo',
            lines: [
              'That is today\'s history story. The next one is even heavier. Subscribe and like so you do not miss it.',
              'Do you think the choice back then was right? Tell me in the comments. See you in the next story.'
            ]
          }
        }
      }
    },

    /* ============================================================ HORROR */
    horror: {
      ko: {
        name: '공포·호러',
        examples: ['심야 편의점 진열대 규칙'],
        hashtags: '#공포 #괴담 #호러 #무서운이야기',
        tags: ['공포', '괴담', '호러', '무서운이야기', '소름', '썰', '미스터리', '밤에보지마세요'],
        pin: [
          '여러분이 겪은 가장 무서운 경험은 무엇인가요? 댓글로 남겨주세요 (너무 무서우면 이모지로).',
          '오늘 밤, 문 잠긴 거 확인하셨나요? A) 확인했다  B) 지금 확인하러 간다 — 댓글로!'
        ],
        hooks: [
          '{T}, 밤 12시 이후에는 보지 마세요.',
          '{T}… 한 번 겪은 사람은 다시 하지 않습니다.',
          '{T} 이야기, 이어폰 끼고 보지 마세요.',
          '{T} 이야기, 3초만 참아보세요. 끝까지 보면 뒤가 없습니다.',
          '솔직히 저는 {T}, 아직도 믿고 싶지 않습니다.'
        ],
        beats: {
          setup: {
            onair: ['불을 켜 두세요', '그날 밤'],
            broll: '어두운 복도 · 깜박이는 전등 · 핸드헬드',
            lines: [
              '오늘 이야기는 {T}입니다. 이 이야기를 들려준 사람은, 그날 이후로 밤에 혼자 있지 못하게 됐습니다.',
              '지금부터 불편한 이야기를 하나 하겠습니다. 주제는 {T}입니다. 끝까지 들을 자신이 없다면, 살짝 밝은 조명을 켜두시길.',
              '{T}. 아주 흔한 일이었습니다. 처음에는 모든 게 평범했습니다. 그런데 그날 밤, 공기가 달라졌습니다.'
            ]
          },
          tension: {
            onair: ['그 소리는 뭐였을까', '문이 열려 있었습니다'],
            broll: '문틈 · 손전등 빛 · 시계 00:00',
            lines: [
              '그날은 평소와 똑같이 지나갔습니다. 그런데 잠자리에 들기 직전, 문 밖에서 소리가 하나 들립니다. 초인종도, 노크도 아닌, 발소리 같은 무언가.',
              '분명히 잠갔습니다. 몇 번이고 확인했습니다. 그런데 다시 보니, 자물쇠는 그대로인데 문이 한가운데쯤 열려 있었습니다.',
              '처음엔 장난이겠거니 했습니다. 그런데 다음 날 아침, 같은 자리에 누군가 남긴 흔적이 있었습니다. 아무도 들어가지 않았어야 할 곳에.'
            ]
          },
          twist: {
            onair: ['진짜는 여기서부터', '똑같은 순서로'],
            broll: '쪽지 클로즈업 · 급격한 화면 전환 · 화이트 플래시',
            lines: [
              '그런데 진짜 무서운 건 여기서부터입니다. 다음 날 다시 가보니, 어제의 흔적은 사라지고 대신 아무도 말하지 않은 쪽지 한 장이 남아 있었습니다.',
              '핵심은 이겁니다. 그 사람은 도망치지 않았습니다. 잡히지 않은 무언가가, 사실은 처음부터 그 집 안에 있었던 겁니다.',
              '여기서 소름 돋는 건, 같은 일을 겪은 사람들이 하나도 아니라는 점입니다. 서로 다른 동네, 서로 다른 시간, 그런데 완전히 똑같은 순서로.'
            ]
          },
          deep: {
            onair: ['목격자가 하나가 아니다', '같은 세부까지'],
            broll: '인터뷰 재현 · 흔들리는 카메라',
            lines: [
              '여기서 한 가지 더. 이런 이야기에는 공통점이 있습니다. 목격자가 하나둘이 아니라는 것. 서로 모르는 사람들이, 같은 세부까지 말한다는 겁니다.'
            ]
          },
          payoff: {
            onair: ['문을 꼭 잠그세요', '정말 잠겼을까'],
            broll: '잠금장치 클로즈업 · 어두워지는 화면',
            lines: [
              '정리하면 이렇습니다. {T:은/는} 누가 겪었는지가 중요한 게 아닙니다. 언제든 내 집 문 앞에서 시작될 수 있다는 게 핵심입니다.',
              '결국 이 이야기가 남기는 건 하나입니다. 밤이 되면, 우리는 우리 집이 가장 안전한 곳이라고 믿습니다. 그 믿음을 의심하게 만드는 것, 그게 이 이야기의 전부입니다.',
              '그래서 오늘 밤, 문을 꼭 잠그세요. 두 번 확인하시고요. 그런데 문이 잠겼다는 걸, 정말 누가 확인해 주나요?'
            ]
          },
          cta: {
            onair: ['다음 이야기', '구독 · 좋아요'],
            broll: '구독 버튼 애니메이션 · 채널 로고',
            lines: [
              '여기까지가 오늘의 이야기입니다. 다음 편은 더 소름 돋습니다. 구독해 두시면, 그 밤에 바로 찾아갑니다.',
              '여러분은 이런 상황에서 어떻게 하시겠어요? 댓글에 적어주세요. 다음 이야기는 내일 밤에 올라옵니다.',
              '무서웠다면 좋아요 한 번. 안 무서웠다면, 그건 아직 끝을 안 봤다는 뜻입니다. 구독하고 다음 편에서 확인하세요.'
            ]
          }
        }
      },
      en: {
        name: 'Horror Story',
        examples: ['The night shift convenience store rules'],
        hashtags: '#horror #scarystory #creepy #ghoststory',
        tags: ['horror', 'scary story', 'creepy', 'ghost story', 'storytime', 'night story', 'true scare'],
        pin: [
          'What is the scariest thing that ever happened to you? Comment below (or just leave a 😱).',
          'Did you check your door lock tonight? A) Yes  B) Going right now — comment!'
        ],
        hooks: [
          'Do not watch this {T} story after midnight.',
          '{T}… nobody who tries it does it twice.',
          'Put your headphones in for this {T} story. Or maybe do not.',
          'Wait three seconds. {T} — and you will not want to look behind you.',
          'Honestly, I still do not want to believe {T}.'
        ],
        beats: {
          setup: {
            onair: ['Leave a light on', 'That night'],
            broll: 'Dark hallway · flickering light · handheld',
            lines: [
              'Today\'s story is {T}. The person who told it has not been able to stay alone at night since.',
              'Let me tell you something uncomfortable. The topic is {T}. If you are not sure you can finish it, leave a light on.'
            ]
          },
          tension: {
            onair: ['What was that sound?', 'The door was open'],
            broll: 'Door gap · flashlight beam · clock 00:00',
            lines: [
              'That day went by like any other. Then, right before bed, a sound came from outside the door. Not a knock. Not a bell. Something like footsteps.',
              'I locked it. I checked again and again. But when I looked back, the lock was untouched — and the door was open just a crack.'
            ]
          },
          twist: {
            onair: ['This is where it starts', 'The same order, every time'],
            broll: 'Note close-up · hard cut · white flash',
            lines: [
              'And here is where it gets worse. The next morning, the marks were gone. In their place was a note nobody in that house had written.',
              'Here is the point. The person did not run. Whatever it was, it had been inside the house from the very beginning.'
            ]
          },
          deep: {
            onair: ['Never just one witness', 'The same detail'],
            broll: 'Reenactment interview · shaky camera',
            lines: [
              'One more thing. These stories share something: there is never just one witness. People who never met describe the same detail.'
            ]
          },
          payoff: {
            onair: ['Lock your door', 'Is it really locked?'],
            broll: 'Door lock close-up · fade to dark',
            lines: [
              'So here is the summary. With {T}, it does not matter who it happened to. What matters is that it can start at your front door tonight.',
              'In the end, this story leaves one thing. At night, we trust our home is the safest place in the world. Questioning that trust — that is the whole story.'
            ]
          },
          cta: {
            onair: ['Next story', 'Subscribe · like'],
            broll: 'Subscribe button animation · channel logo',
            lines: [
              'That is today\'s story. The next one is even worse. Subscribe, and it will find you that night.',
              'What would you do in that situation? Tell me in the comments. The next story drops tomorrow night.'
            ]
          }
        }
      }
    },

    /* ============================================================ TIPS */
    tips: {
      ko: {
        name: '꿀팁·정보',
        examples: ['충전기 오래 쓰는 법'],
        hashtags: '#꿀팁 #생활팁 #정보 #노하우',
        tags: ['꿀팁', '정보', '생활팁', '절약', '노하우', '꿀팁정보', '알아두면좋은', '가이드'],
        pin: [
          '여러분이 아는 꿀팁 하나만 댓글로 공유해 주세요!',
          '이 방법, 써보시겠어요? A) 바로 해본다  B) 저장해 두고 본다 — 댓글로 알려주세요!'
        ],
        hooks: [
          '{T}, 이걸 모르면 계속 손해 보십니다.',
          '{T}… 30초만 투자하면 평생 씁니다.',
          '{T} 하는 방법, 대부분 반대로 하고 있습니다.',
          '{T} 관련해서, 딱 3가지만 기억하세요.',
          '솔직히 저는 {T}, 돈 내고 배웠습니다. 지금은 공짜로 알려드립니다.'
        ],
        beats: {
          setup: {
            onair: ['핵심은 3가지', '오늘 바로 써먹기'],
            broll: '깔끔한 인포그래픽 · 손글씨 체크리스트',
            lines: [
              '오늘은 {T}에 대해 정리해드리겠습니다. 어렵게 생각할 필요 없습니다. 핵심은 딱 세 가지입니다.',
              '지금부터 순서대로만 따라오시면 됩니다. 주제는 {T}. 끝까지 보시면, 오늘 바로 써먹을 수 있습니다.',
              '{T}. 많은 분들이 이걸 어렵게 느끼는데, 사실 순서만 바꾸면 훨씬 쉬워집니다.'
            ]
          },
          tension: {
            onair: ['여기서 실수합니다', '순서가 바뀌면 끝'],
            broll: '전후 비교 화면 · 체크 표시 애니메이션',
            lines: [
              '대부분은 여기서 실수합니다. 가장 먼저 해야 할 일을 뒤로 미루거든요. 순서가 바뀌면 같은 노력도 절반의 결과밖에 안 나옵니다.',
              '첫 번째는 확인입니다. 내 상황이 어떤지 모른 채로 시작하면, 시간과 돈을 두 번 씁니다. 시작 전에 딱 1분만 확인해 보세요.',
              '많은 분들이 정보가 없어서 못 한다고 생각합니다. 그런데 실제로는 정보가 너무 많아서 못 합니다. 기준이 없으면 뭘 골라야 할지 모르니까요.'
            ]
          },
          twist: {
            onair: ['마지막 한 단계', '하나만 바꾸세요'],
            broll: '숫자 강조 자막 · 초록 체크 컷',
            lines: [
              '그런데 진짜 중요한 건 따로 있습니다. 사람들이 신경 쓰지 않는 마지막 한 단계, 이걸 하느냐 마느냐로 결과가 두 배 차이 납니다.',
              '핵심은 이겁니다. 비싼 방법이 아니라, 매일 반복할 수 있는 가장 쉬운 방법이 이깁니다. 오늘 알려드릴 건 딱 그겁니다.',
              '그리고 여기, 대부분이 놓치는 포인트. 처음엔 욕심내지 말고 딱 하나만 바꾸세요. 하나가 습관이 되면 나머지는 따라옵니다.'
            ]
          },
          deep: {
            onair: ['순서를 바꿔보세요', '막히면 순서 문제'],
            broll: '단계별 번호 그래픽 · 리와인드 컷',
            lines: [
              '여기서 한 가지 더. 오늘 알려드린 걸 하다가 안 되면, 방법을 바꾸지 말고 순서를 바꿔보세요. 대부분은 순서 문제로 막힙니다.'
            ]
          },
          payoff: {
            onair: ['첫째 · 둘째 · 셋째', '저장해 두세요'],
            broll: '체크리스트 3줄 · 저장 아이콘',
            lines: [
              '정리하면 이렇습니다. 첫째, 확인하고 시작하기. 둘째, 기준을 하나만 정하기. 셋째, 매일 반복하기. 이 세 가지면 충분합니다.',
              '그래서 {T:은/는} 어렵지 않습니다. 지금 이 영상 저장해 두시고, 오늘 딱 한 번만 따라 해보세요. 차이는 며칠 안에 보입니다.',
              '결국 중요한 건 정보가 아니라 실행입니다. 오늘 배운 것 중 하나만 골라서, 지금 바로 해보시길 바랍니다.'
            ]
          },
          cta: {
            onair: ['구독 · 저장', '댓글로 공유'],
            broll: '구독 버튼 애니메이션 · 채널 로고',
            lines: [
              '도움이 되셨다면 구독과 좋아요 한 번만 눌러주세요. 매일 바로 써먹는 꿀팁만 올려드립니다.',
              '여러분은 어떤 방법을 쓰고 계신가요? 댓글로 공유해 주세요. 다음 편에서 더 쉬운 방법으로 찾아뵙겠습니다.',
              '이 팁이 유용했다면 저장해 두세요. 나중에 필요할 때, 분명 다시 찾게 됩니다. 구독도 함께 부탁드립니다.'
            ]
          }
        }
      },
      en: {
        name: 'Tips & How-to',
        examples: ['How to make your charger last longer'],
        hashtags: '#tips #lifehacks #howto #useful',
        tags: ['tips', 'lifehacks', 'how to', 'useful tips', 'guide', 'save money', 'diy'],
        pin: [
          'Share one tip you know in the comments!',
          'Will you try this? A) Doing it now  B) Saving it for later — comment!'
        ],
        hooks: [
          '{T} — if you do not know this, you are losing out.',
          '{T}… 30 seconds now, and you will use it for life.',
          'Most people do {T} completely backwards.',
          'For {T}, just remember three things.',
          'Honestly, I paid to learn {T}. Now it is free.'
        ],
        beats: {
          setup: {
            onair: ['3 key points', 'Use it today'],
            broll: 'Clean infographic · handwritten checklist',
            lines: [
              'Today we are breaking down {T}. It is not as hard as it looks. There are really only three key points.',
              'Here is how to do {T}, step by step. Watch to the end and you can use it today.'
            ]
          },
          tension: {
            onair: ['This is the mistake', 'Order changes everything'],
            broll: 'Before and after · check mark animation',
            lines: [
              'This is where most people go wrong. They leave the most important step for last. Change the order, and the same effort gives half the result.',
              'Most people think they cannot do it because they lack information. Actually it is the opposite — there is too much information and no simple standard to follow.'
            ]
          },
          twist: {
            onair: ['The last step', 'Change just one thing'],
            broll: 'Big number caption · green check cut',
            lines: [
              'But here is what actually matters. One last step most people skip. Do it or do not, and the result doubles or disappears.',
              'Here is the point. The expensive method does not win. The easiest method you can repeat every day wins. That is exactly what this is.'
            ]
          },
          deep: {
            onair: ['Change the order', 'Stuck? It is the order'],
            broll: 'Numbered step graphic · rewind cut',
            lines: [
              'One more thing. If it does not work, do not change the method — change the order. Most people get stuck on order, not skill.'
            ]
          },
          payoff: {
            onair: ['First · second · third', 'Save this'],
            broll: 'Three-line checklist · save icon',
            lines: [
              'So here is the summary. One: check before you start. Two: pick a single standard. Three: repeat it daily. That is enough.',
              'So {T} is not hard. Save this video and try it once today. You will see a difference within days.'
            ]
          },
          cta: {
            onair: ['Subscribe · save', 'Share below'],
            broll: 'Subscribe button animation · channel logo',
            lines: [
              'If this helped, hit subscribe and like. I post tips you can use the same day.',
              'What method do you use? Share it in the comments. See you in the next one with something even easier.'
            ]
          }
        }
      }
    },

    /* ============================================================ REVIEW */
    review: {
      ko: {
        name: '제품 리뷰',
        examples: ['가성비 무선 이어폰'],
        hashtags: '#제품리뷰 #내돈내산 #가성비 #리뷰',
        tags: ['제품리뷰', '리뷰', '가성비', '내돈내산', '사용기', '추천', '비교', '언박싱'],
        pin: [
          '이 제품 써보신 분 있나요? 장단점 하나씩만 댓글로 남겨주세요!',
          '다음에 비교해 드렸으면 하는 제품이 있나요? 1번 아니면 2번 — 댓글로!'
        ],
        hooks: [
          '{T}, 사기 전에 이 영상 먼저 보세요.',
          '{T}… 써보고 결론이 바뀌었습니다.',
          '{T} 살까 말까 고민 중이라면, 30초만 투자하세요.',
          '{T} 관련해서, 광고가 아니라 솔직하게 말씀드립니다.',
          '솔직히 저는 {T}, 기대 안 했습니다. 그런데 틀렸습니다.'
        ],
        beats: {
          setup: {
            onair: ['솔직 리뷰', '단점부터 말합니다'],
            broll: '제품 언박싱 · 클로즈업 · 스펙 자막',
            lines: [
              '오늘은 {T} 솔직 리뷰입니다. 장점만 늘어놓는 리뷰는 많으니까, 단점부터 말씀드리겠습니다.',
              '지금부터 {T:을/를} 직접 써보고 느낀 점, 솔직하게 정리해드립니다. 살지 말지 고민 중이라면 끝까지 보세요.',
              '{T}, 결론부터 말하면 “용도에 따라 다르다”입니다. 어떤 사람에게 맞고 어떤 사람에게 안 맞는지, 지금부터 가려드리겠습니다.'
            ]
          },
          tension: {
            onair: ['좋은 점', '그런데 문제가…'],
            broll: '실사용 장면 · 핸드헬드 클로즈업',
            lines: [
              '먼저 좋은 점입니다. 일단 손에 잡히는 느낌부터가 다릅니다. 이 가격대에서 이 정도 마감이면, 솔직히 기대 이상입니다.',
              '그런데 여기서 문제가 하나 나옵니다. 설명서에 없는 게 하나 있는데, 이걸 모르면 첫인상이 완전히 무너집니다.',
              '장점은 분명합니다. 쓰는 시간이 줄고, 매일 쓰게 됩니다. 그런데 그만큼 신경 써야 할 부분도 생깁니다.'
            ]
          },
          twist: {
            onair: ['아무나 좋은 제품이 아니다', '구매 전 체크 2가지'],
            broll: '비교 표 · 별점 그래픽 · 체크리스트',
            lines: [
              '반전은 단점 쪽에 있습니다. 하루 이틀은 괜찮은데, 일주일이 지나면 슬슬 불편함이 보입니다. 대부분의 리뷰가 이 부분을 빼먹습니다.',
              '핵심은 이겁니다. 이 제품은 “누구나 좋은 제품”이 아닙니다. 딱 이 조건에 맞는 사람에게만 가성비가 터집니다.',
              '그리고 여기, 구매 전에 꼭 확인해야 할 포인트. 호환성과 사후 지원, 이 두 가지만 체크하면 반은 거른 겁니다.'
            ]
          },
          deep: {
            onair: ['가격 이력 확인', '구매 시점이 중요'],
            broll: '가격 그래프 · 캘린더 컷',
            lines: [
              '여기서 한 가지 더. 같은 제품이라도 구매 시점에 따라 가격이 꽤 달라집니다. 사기 전에 가격 이력만 한 번 확인해도 손해를 줄일 수 있습니다.'
            ]
          },
          payoff: {
            onair: ['이 조건이면 사세요', '결론 한 줄'],
            broll: '결론 카드 · 체크/엑스 그래픽',
            lines: [
              '정리하면 이렇습니다. 이 조건에 맞으면 사세요. 아니라면, 비슷한 가격에 더 맞는 대안이 있습니다. 그건 다음 영상에서 다루겠습니다.',
              '그래서 {T:은/는} “가성비는 좋지만, 아무나 사면 안 되는 제품”입니다. 이 한 줄만 기억하시면 됩니다.',
              '결론은 하나입니다. 필요한 기능이 있다면 살 만합니다. 그냥 싸다는 이유만이라면, 한 번 더 생각해 보세요.'
            ]
          },
          cta: {
            onair: ['다음 편: 대안 비교', '구독 · 좋아요'],
            broll: '구독 버튼 애니메이션 · 채널 로고',
            lines: [
              '이 리뷰가 도움이 되셨다면 구독과 좋아요 부탁드립니다. 다음 편에서는 비슷한 가격대의 대안을 비교해 드립니다.',
              '여러분은 어떤 기준으로 고르시나요? 댓글로 알려주세요. 실제 구매자 후기도 이어서 정리해 드리겠습니다.',
              '구매 전에 이 영상 저장해 두시면, 나중에 분명 도움이 됩니다. 구독도 함께 부탁드립니다.'
            ]
          }
        }
      },
      en: {
        name: 'Product Review',
        examples: ['Budget wireless earbuds'],
        hashtags: '#productreview #honestreview #worthit #review',
        tags: ['product review', 'review', 'honest review', 'worth it', 'gadget', 'comparison', 'unboxing', 'best budget'],
        pin: [
          'Anyone here tried this? Leave one pro and one con in the comments!',
          'What should I compare next? Comment 1 or 2!'
        ],
        hooks: [
          'Before you buy {T}, watch this first.',
          '{T}… after using it for a while, my conclusion changed.',
          'On the fence about {T}? Give me 30 seconds.',
          'This is not an ad. An honest take on {T}.',
          'Honestly, I did not expect much from {T}. I was wrong.'
        ],
        beats: {
          setup: {
            onair: ['Honest review', 'Downsides first'],
            broll: 'Unboxing · close-up · spec captions',
            lines: [
              'Today\'s honest review is about {T}. There are plenty of reviews that only list the good parts, so I will start with the downsides.',
              'Here is what I actually felt after using {T}. If you are deciding whether to buy, stay to the end.'
            ]
          },
          tension: {
            onair: ['The good parts', 'But here is the catch'],
            broll: 'In-use shots · handheld close-up',
            lines: [
              'First, the good parts. Right out of the box it feels different. At this price point, the finish is honestly better than expected.',
              'But here is the catch. There is one thing that is not in the manual, and if you miss it, the whole first impression falls apart.'
            ]
          },
          twist: {
            onair: ['Not for everyone', 'Two checks before buying'],
            broll: 'Comparison table · star rating graphic · checklist',
            lines: [
              'Here is the twist. Day one and day two are fine, but after a week the small annoyances show up. Most reviews skip this part.',
              'Here is the point. This is not a product for everyone. It is great value only if you match one specific condition.'
            ]
          },
          deep: {
            onair: ['Check the price history', 'Timing matters'],
            broll: 'Price graph · calendar cut',
            lines: [
              'One more thing. The price moves a lot depending on when you buy. Checking the price history once before buying saves real money.'
            ]
          },
          payoff: {
            onair: ['Buy if this fits', 'One-line verdict'],
            broll: 'Verdict card · check and cross graphics',
            lines: [
              'So here is the summary. If you match that condition, buy it. If not, there is a better option at a similar price — that is the next video.',
              'So {T} is good value, but not for everyone. That one line is all you need to remember.'
            ]
          },
          cta: {
            onair: ['Next: the alternative', 'Subscribe · like'],
            broll: 'Subscribe button animation · channel logo',
            lines: [
              'If this review helped, subscribe and like. Next, I will compare a cheaper alternative in the same price range.',
              'What matters most when you choose? Tell me in the comments. I will follow up with real buyer feedback.'
            ]
          }
        }
      }
    },

    /* ============================================================ BRAIN */
    brain: {
      ko: {
        name: '뇌과학·심리',
        examples: ['뇌가 밤에 불안해지는 이유'],
        hashtags: '#뇌과학 #심리 #습관 #자기계발',
        tags: ['뇌과학', '심리', '습관', '동기부여', '자기계발', '집중력', '마음', '지식'],
        pin: [
          '여러분은 의지력과 환경 중 어느 쪽이 더 중요하다고 생각하세요? A) 의지력  B) 환경 — 댓글로!',
          '오늘 바꿔볼 “10초 마찰” 하나만 댓글로 남겨주세요!'
        ],
        hooks: [
          '{T}, 지금부터 1분만 들여다보세요.',
          '{T}… 사실 뇌가 먼저 그럽니다.',
          '{T}, 3초만 참아보세요. 당신이 그렇게 하는 이유가 있습니다.',
          '{T} 때문에 당신이 매일 지치는 겁니다.',
          '솔직히 저도 {T}, 오해하고 있었습니다.'
        ],
        beats: {
          setup: {
            onair: ['의지력 문제가 아니다', '뇌 구조의 문제'],
            broll: '뇌 일러스트 · 신경망 애니메이션 · 미니멀 모션',
            lines: [
              '오늘은 {T}에 대한 이야기입니다. 이건 의지력 문제가 아니라, 뇌 구조의 문제입니다.',
              '지금부터 {T:이/가} 왜 일어나는지, 뇌과학으로 짧게 풀어드립니다. 1분만 따라와 보세요.',
              '{T}. 우리는 이걸 “습관”이라고 부릅니다. 그런데 실제로는, 뇌가 반복하는 하나의 패턴에 가깝습니다.'
            ]
          },
          tension: {
            onair: ['뇌는 에너지를 아낀다', '지금이 더 크게 보인다'],
            broll: '타이머 · 단순 다이어그램 · 실험 장면',
            lines: [
              '뇌는 원래 에너지를 아끼고 싶어 합니다. 그래서 익숙한 것을 자동으로 반복합니다. 새로 뭘 시작하라고 하면, 먼저 거부감부터 만듭니다.',
              '여기서 중요한 건, 뇌가 “지금”을 “나중”보다 훨씬 크게 느낀다는 점입니다. 그래서 일단 미루는 쪽이 자연스럽습니다.',
              '실험에서 한 가지가 확인됐습니다. 같은 일도 “내가 고른 것”이라고 느끼면, 뇌는 다르게 반응합니다. 선택의 감각 하나로 행동이 바뀝니다.'
            ]
          },
          twist: {
            onair: ['환경이 이긴다', '10초의 마찰'],
            broll: '전후 비교 · 슬라이더 애니메이션 · 숫자 자막',
            lines: [
              '그런데 반전은 여기서 나옵니다. 우리는 “의지가 약해서”가 아니라, “환경이 너무 강해서” 포기합니다. 환경을 바꾸면 의지는 필요 없어집니다.',
              '핵심은 이겁니다. 뇌는 결심이 아니라 “마찰”에 반응합니다. 시작하는 데 걸리는 시간을 10초 줄이는 것만으로, 행동 확률은 크게 올라갑니다.',
              '그리고 여기, 대부분이 반대로 아는 사실. 노력의 양보다 타이밍이 결과를 만듭니다. 같은 행동도 언제 하느냐에 따라 뇌가 다르게 처리합니다.'
            ]
          },
          deep: {
            onair: ['뇌는 예측하기 시작한다', '오늘 한 번이 중요'],
            broll: '반복 아이콘 · 캘린더 컷',
            lines: [
              '여기서 한 가지 더. 뇌는 반복을 기억하는 게 아니라, 반복을 예상하기 시작합니다. 그래서 “오늘 한 번”이 가장 중요합니다.'
            ]
          },
          payoff: {
            onair: ['의지보다 환경', '게으른 게 아니다'],
            broll: '핵심 문장 자막 · 미니멀 인포그래픽',
            lines: [
              '정리하면 이렇습니다. 의지력을 믿지 말고, 환경을 바꾸세요. 시작까지의 거리를 줄이세요. 뇌는 생각보다 단순하고, 그래서 바꾸기 쉽습니다.',
              '그래서 {T:은/는} 당신의 의지가 아니라 습관의 문제입니다. 오늘 딱 하나만 바꿔보세요. 뇌는 하루만 반복해도 다르게 반응합니다.',
              '결론은 하나입니다. 당신은 게으른 게 아닙니다. 뇌가 원래 그렇게 설계돼 있을 뿐입니다. 설계를 알면, 바꿀 수 있습니다.'
            ]
          },
          cta: {
            onair: ['구독 · 좋아요', '댓글로 알려주세요'],
            broll: '구독 버튼 애니메이션 · 채널 로고',
            lines: [
              '도움이 되셨다면 구독과 좋아요 부탁드립니다. 매일 뇌과학으로 생활을 바꾸는 방법을 올려드립니다.',
              '여러분은 언제 가장 많이 지치시나요? 댓글로 알려주세요. 다음 편에서 그 상황에 맞는 방법을 다룹니다.',
              '오늘 배운 것 딱 하나만, 지금 바로 해보세요. 구독해 두시면 다음 편도 놓치지 않습니다.'
            ]
          }
        }
      },
      en: {
        name: 'Brain & Psychology',
        examples: ['Why your brain gets anxious at night'],
        hashtags: '#neuroscience #psychology #habits #mindset',
        tags: ['neuroscience', 'psychology', 'habits', 'brain', 'focus', 'mindset', 'self improvement'],
        pin: [
          'Which matters more: willpower or environment? A) Willpower  B) Environment — comment!',
          'Share one 10-second friction you will remove today!'
        ],
        hooks: [
          '{T} — look at it closely for just one minute.',
          '{T}… actually, your brain is doing it first.',
          '{T} — wait three seconds. There is a reason you do this.',
          'You are tired every day because of {T}.',
          'Honestly, I had {T} wrong too.'
        ],
        beats: {
          setup: {
            onair: ['Not a willpower problem', 'How your brain is wired'],
            broll: 'Brain illustration · neural network animation · minimal motion',
            lines: [
              'Today is about {T}. This is not a willpower problem. It is how your brain is wired.',
              'Here is why {T} happens, explained through neuroscience in one minute. Follow along.'
            ]
          },
          tension: {
            onair: ['Your brain saves energy', 'Now feels bigger'],
            broll: 'Timer · simple diagram · experiment footage',
            lines: [
              'Your brain is built to save energy. So it repeats what is familiar automatically. Ask it to start something new, and it pushes back first.',
              'Here is the key: your brain feels “now” much more strongly than “later.” So putting things off is actually the natural default.'
            ]
          },
          twist: {
            onair: ['Environment wins', '10 seconds of friction'],
            broll: 'Before and after · slider animation · number caption',
            lines: [
              'But here is the twist. We do not give up because our willpower is weak. We give up because the environment is too strong. Change the environment, and willpower is not needed.',
              'Here is the point. Your brain responds to friction, not to decisions. Cutting 10 seconds off starting time can dramatically raise the odds you actually do it.'
            ]
          },
          deep: {
            onair: ['Your brain starts predicting', 'Once today matters'],
            broll: 'Repeat icon · calendar cut',
            lines: [
              'One more thing. Your brain does not just remember repetition — it starts predicting it. So doing it once today matters most.'
            ]
          },
          payoff: {
            onair: ['Environment over willpower', 'You are not lazy'],
            broll: 'Key sentence caption · minimal infographic',
            lines: [
              'So here is the summary. Do not trust willpower — change the environment. Shorten the distance to starting. Your brain is simpler than you think, and that makes it changeable.',
              'So {T} is not about your will. It is about habits. Change just one thing today. Your brain responds differently after a single day of repetition.'
            ]
          },
          cta: {
            onair: ['Subscribe · like', 'Tell me below'],
            broll: 'Subscribe button animation · channel logo',
            lines: [
              'If this helped, subscribe and like. Every day I share one brain-science way to change your routine.',
              'When do you feel most drained? Tell me in the comments. Next I will cover what to do about it.'
            ]
          }
        }
      }
    }
  };

  /* ------------------------------------------------------------------ PRO template packs */
  const PACK_LIST = [
    { id: 'countdown', icon: '🥇' },
    { id: 'myth', icon: '🧨' },
    { id: 'checklist', icon: '✅' },
    { id: 'qna', icon: '💬' }
  ];

  const PACKS = {
    countdown: {
      ko: {
        name: 'TOP 3 카운트다운',
        desc: '3위 → 2위 → 1위로 끌고 가는 랭킹형 대본',
        beats: {
          setup: {
            label: 'TOP 3 소개', hint: '무엇을 3개로 줄이는지 한 문장',
            onair: ['TOP 3 시작', '3위부터 갑니다'],
            broll: '랭킹 번호 그래픽 · 카운트다운 타이머',
            lines: [
              '오늘은 {T}에 대한 TOP 3입니다. 세 번째부터 갑니다. 끝까지 보셔야 1등이 뭔지 알 수 있습니다.',
              '{T}, TOP 3로 정리했습니다. 순서는 제 기준이니, 여러분의 1등은 댓글로 알려주세요.'
            ]
          },
          tension: {
            label: '3위 · 2위', hint: '3위와 2위 항목 이름 + 한 줄 설명',
            onair: ['3위', '2위는 방향이 다릅니다'],
            broll: '3위·2위 제품 컷 · 번호 배지',
            lines: [
              '3위입니다. 가장 무난하지만, 빠지면 아쉬운 선택지입니다. 많은 사람이 여기서 멈추는데, 아직 두 개 남았습니다.',
              '3위는 이겁니다. 첫인상은 평범한데, 써볼수록 왜 3위인지 알게 됩니다. 그리고 2위는 방향이 완전히 다릅니다.'
            ]
          },
          twist: {
            label: '1위 공개', hint: '1위가 1위인 이유 한 문장',
            onair: ['1위 공개', '역전'],
            broll: '1위 확대 컷 · 화면 반전 효과',
            lines: [
              '2위를 건너뛰고 바로 1위입니다. 2위는 여러분이 예상할 수 있는 그거라서, 놀라운 건 1위입니다.',
              '그리고 1위. 대부분이 이걸 3위쯤으로 생각하는데, 다시 따져보면 이야기가 달라집니다.'
            ]
          },
          deep: {
            label: '보너스 항목', hint: '아깝게 4위로 밀린 항목 하나',
            onair: ['아쉬운 4위', '보너스'],
            broll: '4위 항목 컷 · 흑백 처리',
            lines: [
              '여기서 한 가지 더. 아깝게 4위로 밀린 항목이 하나 있습니다. 취향에 따라선 이게 1위인 분들도 있을 거예요. 빼기는 아까워서 같이 넣었습니다.'
            ]
          },
          payoff: {
            label: '랭킹 정리', hint: '3·2·1위를 한 줄씩 요약',
            onair: ['3위 무난함 · 2위 익숙함 · 1위 의외성', '한 줄 정리'],
            broll: '3줄 요약 카드 · 번호 재배치',
            lines: [
              '정리하면 3위는 무난함, 2위는 익숙함, 1위는 의외성입니다. 여러분의 1위는 몇 위였나요?',
              '3, 2, 1위를 한 줄로 줄이면 이렇습니다. 때로는 가장 눈에 안 띄는 게 가장 오래 갑니다.'
            ]
          },
          cta: {
            label: '구독 유도',
            onair: ['여러분의 1위는?', '구독 · 댓글'],
            broll: '구독 버튼 애니메이션 · 채널 로고',
            lines: [
              '여러분의 순위도 댓글로 알려주세요. 다음 카운트다운에서 다뤘으면 하는 주제가 있다면 구독하고 남겨주세요.',
              '구독해 두시면 다음 TOP 3도 바로 보실 수 있습니다. 좋아요 한 번이 제작에 큰 힘이 됩니다.'
            ]
          }
        }
      },
      en: {
        name: 'Top-3 Countdown',
        desc: 'Ranked script that pulls from #3 down to #1',
        beats: {
          setup: {
            label: 'Top-3 Intro', hint: 'What you are ranking in one sentence',
            onair: ['Top 3 starts', 'Number 3 first'],
            broll: 'Ranking number graphic · countdown timer',
            lines: [
              'Today is a top three for {T}. We start with number three. Watch to the end to find out what is number one.',
              '{T}, ranked top three. The order is my call — tell me your number one in the comments.'
            ]
          },
          tension: {
            label: '#3 and #2', hint: 'Names and one-line reasons for #3 and #2',
            onair: ['Number 3', 'Number 2 is different'],
            broll: 'Shots of #3 and #2 · number badge',
            lines: [
              'Number three. The safest pick, and you would miss it if it were gone. Most people stop here — but two are left.',
              'Number three is this. It looks average at first, then grows on you. And number two goes in a completely different direction.'
            ]
          },
          twist: {
            label: 'Number One', hint: 'Why #1 is #1 in one sentence',
            onair: ['Number one', 'The upset'],
            broll: 'Zoom on #1 · flip transition',
            lines: [
              'Skipping straight to number one. Number two is what you would expect, so the surprise is number one.',
              'And number one. Most people rank this around third, but when you look again, the story changes.'
            ]
          },
          deep: {
            label: 'Bonus Pick', hint: 'One item that just missed the cut',
            onair: ['So close: #4', 'Bonus'],
            broll: '#4 item shot · desaturated',
            lines: [
              'One more thing. One pick just missed fourth place. Some of you might rank it first. It felt wrong to leave it out.'
            ]
          },
          payoff: {
            label: 'Ranking Recap', hint: 'Summarize #3, #2, #1 in one line each',
            onair: ['Safe · familiar · surprising', 'One-line recap'],
            broll: 'Three-line recap card · numbers reorder',
            lines: [
              'To sum up: number three is safe, number two is familiar, number one is the surprise. Where did yours rank?',
              'Three, two, one in one line: sometimes the one nobody notices lasts the longest.'
            ]
          },
          cta: {
            label: 'Subscribe Nudge',
            onair: ['What is your #1?', 'Subscribe · comment'],
            broll: 'Subscribe button animation · channel logo',
            lines: [
              'Share your ranking in the comments. If there is a topic you want counted down next, subscribe and tell me.',
              'Subscribe and you will catch the next top three right away. One like helps a lot.'
            ]
          }
        }
      }
    },
    myth: {
      ko: {
        name: '오해 3가지 반박',
        desc: '흔한 오해를 하나씩 뒤집는 팩트체크형 대본',
        beats: {
          setup: {
            label: '오해 소개', hint: '사람들이 많이 믿는 말 한 가지',
            onair: ['오해 3가지', '하나라도 믿고 있었다면'],
            broll: '체크리스트 · X 표 그래픽 · 질문 자막',
            lines: [
              '{T}에 대해 흔히 퍼진 오해, 오늘 세 가지를 정리합니다. 하나라도 믿고 있었다면 끝까지 보세요.',
              '오늘의 주제는 {T}, “사실은 그렇지 않습니다” 편입니다. 오해 세 가지를 차례로 깨드리겠습니다.'
            ]
          },
          tension: {
            label: '오해 1 · 2', hint: '오해 문장과 반대 근거 한 줄',
            onair: ['오해 1', '오해 2 — 방향이 틀렸다'],
            broll: '오해 문장 → 반전 문장 전환 · X 표',
            lines: [
              '첫 번째 오해입니다. “다 그런 건데…”라고들 합니다. 그런데 조건이 조금만 달라지면 결론도 완전히 달라집니다.',
              '많은 사람이 같은 말을 반복합니다. 하지만 확인해 보면, 그 말의 출처가 어디인지 아는 사람은 없습니다.'
            ]
          },
          twist: {
            label: '오해 3 · 핵심', hint: '가장 큰 오해 + 실제 사실',
            onair: ['가장 큰 오해', '사실은 선택할 수 있다'],
            broll: '비교 표 · 팩트 카드 · O/X 애니메이션',
            lines: [
              '두 번째, 그리고 가장 큰 오해. 반대로 알고 있는 경우가 많습니다. 방향이 틀리면 노력할수록 손해입니다.',
              '세 번째 오해가 핵심입니다. 사람들이 “그건 원래 그렇다”고 넘기는 부분, 사실은 선택할 수 있는 영역입니다.'
            ]
          },
          deep: {
            label: '출처 확인법', hint: '그 말이 어디서 왔는지 찾는 법',
            onair: ['그 말, 출처가 있나요?', '한 번만 검색해 보세요'],
            broll: '검색 화면 · 신뢰도 체크리스트',
            lines: [
              '여기서 한 가지 더. 오해는 대부분 “원래 그렇다”는 말로 포장돼 있습니다. 그 말을 들으면 딱 한 번만 물어보세요. “그거, 어디서 나온 말이세요?” 그것만으로 절반은 걸러집니다.'
            ]
          },
          payoff: {
            label: '사실 정리', hint: '오해와 사실을 한 줄씩 대조',
            onair: ['조건 확인 · 반대 의심 · 선택 가능', '오해와 사실을 나눠 보세요'],
            broll: '오해/사실 2단 표 · 체크 표시',
            lines: [
              '정리하면 이렇습니다. 첫째, 조건을 확인하세요. 둘째, 반대 방향도 의심하세요. 셋째, 선택할 수 있는 건 포기하지 마세요.',
              '그래서 {T}, 오해와 사실을 나눠서 보면 훨씬 단순해집니다. 오늘부터는 근거부터 찾아보세요.'
            ]
          },
          cta: {
            label: '구독 유도',
            onair: ['여러분이 아는 오해는?', '구독 · 댓글'],
            broll: '구독 버튼 애니메이션 · 채널 로고',
            lines: [
              '여러분이 믿고 있던 오해가 있다면 댓글로 남겨주세요. 다음 편에서 확인해 드릴게요. 구독도 부탁드립니다.',
              '이 영상이 도움이 됐다면 저장해 두시고, 주변에 “그거, 사실 아닐 수도 있어”라고 한 번만 말해주세요. 구독도 부탁드립니다.'
            ]
          }
        }
      },
      en: {
        name: '3 Myths Busted',
        desc: 'Fact-check format that flips common beliefs one by one',
        beats: {
          setup: {
            label: 'Myth Intro', hint: 'One thing many people believe',
            onair: ['3 myths', 'If you believed one of these'],
            broll: 'Checklist · X mark graphic · question caption',
            lines: [
              'Today we bust three common myths about {T}. If you believed even one of them, watch to the end.',
              'Today is {T}, the “actually, no” edition. Three myths, busted one by one.'
            ]
          },
          tension: {
            label: 'Myth 1 · 2', hint: 'The myth plus one line of counter-evidence',
            onair: ['Myth 1', 'Myth 2 — backwards'],
            broll: 'Myth line flips to truth · X mark',
            lines: [
              'Myth number one. People say “it is always like that.” But change one condition, and the conclusion flips.',
              'Many people repeat the same line. But ask where it came from, and nobody knows the source.'
            ]
          },
          twist: {
            label: 'Myth 3 · Core', hint: 'The biggest myth + what is actually true',
            onair: ['The biggest myth', 'Actually, you can choose'],
            broll: 'Comparison table · fact card · O/X animation',
            lines: [
              'Myth two, and the biggest one. Many people have it backwards. Go in the wrong direction and more effort means more loss.',
              'Myth three is the key one. The part people wave off as “that is just how it is” — you can actually choose it.'
            ]
          },
          deep: {
            label: 'Check the Source', hint: 'How to trace where the claim came from',
            onair: ['Where did that come from?', 'One search is enough'],
            broll: 'Search screen · credibility checklist',
            lines: [
              'One more thing. Myths are usually wrapped in “that is just how it is.” Next time, ask one question: “where did you hear that?” That alone filters half of them.'
            ]
          },
          payoff: {
            label: 'Truth Recap', hint: 'Myth vs truth side by side',
            onair: ['Check conditions · doubt the opposite · choose', 'Split myth from truth'],
            broll: 'Two-column myth/truth table · check marks',
            lines: [
              'To sum up. One: check the conditions. Two: doubt the opposite direction too. Three: never give up on what you can choose.',
              'So {T} gets much simpler once you split myth from truth. From today, look for the evidence first.'
            ]
          },
          cta: {
            label: 'Subscribe Nudge',
            onair: ['What myth do you know?', 'Subscribe · comment'],
            broll: 'Subscribe button animation · channel logo',
            lines: [
              'If you know a myth worth busting, leave it in the comments. I will check it in the next one. Subscribe too.',
              'If this helped, save it and tell one person “that might not be true.” And subscribe for more.'
            ]
          }
        }
      }
    },
    checklist: {
      ko: {
        name: '5단계 체크리스트',
        desc: '저장·캡처를 부르는 단계별 실행형 대본',
        beats: {
          setup: {
            label: '체크리스트 소개', hint: '5단계로 무엇을 끝내는지',
            onair: ['5단계 체크리스트', '캡처해 두세요'],
            broll: '번호 1~5 그래픽 · 체크박스 애니메이션',
            lines: [
              '오늘은 {T}, 5단계로 정리합니다. 지금 화면을 캡처해 두시면, 그대로 체크리스트로 쓸 수 있습니다.',
              '{T} 한 번에 끝내는 5단계 체크리스트입니다. 1단계부터 순서대로만 따라오세요.'
            ]
          },
          tension: {
            label: '1~3단계', hint: '준비 → 확인 → 기준 세 단계',
            onair: ['1 준비 · 2 확인 · 3 기준', '3단계는 많이 건너뜁니다'],
            broll: '단계별 번호 컷 · 체크 표시',
            lines: [
              '1단계, 준비입니다. 무엇을 하는지 한 문장으로 적어보세요. 2단계는 확인, 내 상황에서 빠진 게 없는지 점검합니다.',
              '3단계는 가장 많이 건너뛰는 단계입니다. 기준을 하나로 정하고, 그 기준에서 벗어난 건 과감히 버립니다.'
            ]
          },
          twist: {
            label: '4~5단계', hint: '반복 설정과 점검 주기',
            onair: ['4 반복 · 5 점검', '결과를 바꾸는 건 4단계'],
            broll: '캘린더 · 반복 아이콘 · 타이머',
            lines: [
              '4단계는 반복 설정입니다. 같은 시간, 같은 자리에서 하도록 맞춰두세요. 5단계는 점검입니다. 일주일에 한 번, 딱 5분.',
              '여기서 많은 분들이 4단계를 빼먹고 5단계로 갑니다. 그런데 결과를 바꾸는 건 사실 4단계, 즉 반복 설정입니다.'
            ]
          },
          deep: {
            label: '보너스 팁', hint: '체크리스트를 오래 쓰는 작은 습관',
            onair: ['보너스', '체크리스트는 한 장에'],
            broll: '한 장 메모 컷 · 스티커',
            lines: [
              '여기서 한 가지 더. 체크리스트는 한 장에 다 적으세요. 여러 군데 적으면, 어느 것도 끝까지 안 봅니다. 눈에 보이는 한 장이 제일 강합니다.'
            ]
          },
          payoff: {
            label: '5단계 요약', hint: '준비 → 확인 → 기준 → 반복 → 점검',
            onair: ['준비 → 확인 → 기준 → 반복 → 점검', '오늘은 1단계만'],
            broll: '5줄 요약 카드 · 마지막 체크',
            lines: [
              '정리하면 준비, 확인, 기준, 반복, 점검. 다섯 단계면 충분합니다. 오늘은 1단계만 해보세요.',
              '결국 {T}도 단계로 나누면 어렵지 않습니다. 전체를 한 번에 하려고 하지 말고, 오늘 한 단계만 하세요.'
            ]
          },
          cta: {
            label: '구독 유도',
            onair: ['몇 단계까지 하셨나요?', '저장 · 구독'],
            broll: '구독 버튼 애니메이션 · 채널 로고',
            lines: [
              '저장해 두시고 하나씩 체크해 보세요. 몇 단계까지 하셨는지 댓글로 알려주세요. 구독도 부탁드립니다.',
              '이 체크리스트가 유용했다면 저장하고, 다음 단계 영상도 놓치지 않게 구독해 두세요.'
            ]
          }
        }
      },
      en: {
        name: '5-Step Checklist',
        desc: 'Step-by-step action script built for saves and screenshots',
        beats: {
          setup: {
            label: 'Checklist Intro', hint: 'What the 5 steps get done',
            onair: ['5-step checklist', 'Screenshot this'],
            broll: 'Number 1-5 graphic · checkbox animation',
            lines: [
              'Today is {T}, in five steps. Screenshot this screen and use it as your checklist.',
              'Here is the five-step checklist that finishes {T}. Just follow from step one in order.'
            ]
          },
          tension: {
            label: 'Steps 1-3', hint: 'Prepare, check, set a standard',
            onair: ['1 prepare · 2 check · 3 standard', 'Step 3 gets skipped most'],
            broll: 'Numbered step cuts · check marks',
            lines: [
              'Step one, prepare. Write down in one sentence what you are doing. Step two, check — is anything missing in your situation?',
              'Step three is the one most people skip. Pick a single standard, and drop anything that does not meet it.'
            ]
          },
          twist: {
            label: 'Steps 4-5', hint: 'Repeat schedule and review rhythm',
            onair: ['4 repeat · 5 review', 'Step 4 changes the result'],
            broll: 'Calendar · repeat icon · timer',
            lines: [
              'Step four is repetition. Same time, same place. Step five is review — once a week, just five minutes.',
              'Many people skip step four and jump to five. But step four — the repetition setup — is what changes the result.'
            ]
          },
          deep: {
            label: 'Bonus Tip', hint: 'A small habit to keep the checklist alive',
            onair: ['Bonus', 'Keep it on one page'],
            broll: 'Single-page note shot · sticker',
            lines: [
              'One more thing. Put the whole checklist on one page. If it is scattered, you will not finish reading any of it. One visible page is the strongest.'
            ]
          },
          payoff: {
            label: '5-Step Recap', hint: 'Prepare → check → standard → repeat → review',
            onair: ['Prepare → check → standard → repeat → review', 'Just do step 1 today'],
            broll: 'Five-line recap card · final check',
            lines: [
              'To sum up: prepare, check, standard, repeat, review. Five steps are enough. Do just step one today.',
              'So {T} is not hard once you split it into steps. Do not try to do it all at once — do one step today.'
            ]
          },
          cta: {
            label: 'Subscribe Nudge',
            onair: ['How far did you get?', 'Save · subscribe'],
            broll: 'Subscribe button animation · channel logo',
            lines: [
              'Save this and tick them off one by one. Tell me how many steps you finished in the comments. Subscribe too.',
              'If this checklist helps, save it and subscribe so you do not miss the next step video.'
            ]
          }
        }
      }
    },
    qna: {
      ko: {
        name: '자주 묻는 질문 3개',
        desc: '검색 유입을 부르는 FAQ형 대본',
        beats: {
          setup: {
            label: 'FAQ 소개', hint: '가장 많이 나오는 질문 주제',
            onair: ['FAQ 3개', '답이 여기 있습니다'],
            broll: '질문 말풍선 · Q 카드',
            lines: [
              '오늘은 {T}에 대해 가장 많이 나오는 질문 세 개를 뽑아 답해드립니다. 질문이 있으셨다면, 답이 여기 있습니다.',
              '{T} FAQ입니다. 솔직하게, 돌려 말하지 않고 답하겠습니다.'
            ]
          },
          tension: {
            label: '질문 1 · 2', hint: '가장 많은 질문 두 개와 짧은 답',
            onair: ['Q1. 진짜 효과 있나요?', 'Q2. 누구한테 맞나요?'],
            broll: 'Q&A 카드 · 댓글 화면 캡처',
            lines: [
              '첫 번째 질문. “이거, 진짜 효과 있나요?” 답은 “조건에 따라 다릅니다.” 어떤 조건인지 지금부터 하나씩 짚겠습니다.',
              '두 번째 질문. “누구한테 맞나요?” 기준은 하나입니다. 지금 필요로 하는 상황인지, 아닌지. 그게 전부입니다.'
            ]
          },
          twist: {
            label: '질문 3 · 숨은 질문', hint: '초보 질문 + 다들 놓치는 질문',
            onair: ['Q3. 초보도 되나요?', '안 맞으면 어떡하죠?'],
            broll: '질문 카드 전환 · 물음표 애니메이션',
            lines: [
              '세 번째 질문이 가장 많습니다. “초보도 되나요?” 답은 “오히려 초보가 유리합니다.” 습관이 없으니까, 처음부터 맞게 시작할 수 있습니다.',
              '그런데 여기서 대부분이 놓치는 질문. “안 맞으면 어떡하죠?” 그럴 땐 바로 바꾸세요. 붙잡고 있는 게 더 비쌉니다.'
            ]
          },
          deep: {
            label: '댓글 질문 소개', hint: '댓글로 받은 질문 하나',
            onair: ['댓글에서 나온 질문', '이것도 자주 나옵니다'],
            broll: '댓글 캡처 화면 · Q 카드',
            lines: [
              '여기서 한 가지 더. 댓글에 자주 올라오는 질문이 하나 더 있습니다. “그럼 돈은 얼마나 드나요?” 답은 생각보다 단순합니다. 필요한 만큼만, 한 번에 하나씩. 그게 제일 남는 선택입니다.'
            ]
          },
          payoff: {
            label: 'FAQ 정리', hint: '답 세 개를 한 줄씩',
            onair: ['조건에 달렸고 · 기준은 하나 · 초보가 유리', '한 줄로 모으면'],
            broll: '3줄 요약 카드 · 체크 표시',
            lines: [
              '정리하면 이렇습니다. 진짜 효과는 조건에 달렸고, 기준은 하나면 충분하고, 초보가 오히려 유리합니다.',
              '그래서 {T} 관련 질문은 결국 이 한 줄로 모입니다. “내 상황에 맞는지 먼저 확인하세요.”'
            ]
          },
          cta: {
            label: '구독 유도',
            onair: ['더 궁금한 점은 댓글로', '구독 · 댓글'],
            broll: '구독 버튼 애니메이션 · 채널 로고',
            lines: [
              '더 궁금한 게 있다면 댓글로 남겨주세요. 다음 FAQ에서 다뤄드립니다. 구독해 두시면 바로 보실 수 있습니다.',
              '질문이 도움이 됐다면 저장해 두시고, 다음 FAQ도 놓치지 않게 구독해 두세요.'
            ]
          }
        }
      },
      en: {
        name: '3 FAQ Answers',
        desc: 'FAQ script built to pull in search traffic',
        beats: {
          setup: {
            label: 'FAQ Intro', hint: 'What question comes up most',
            onair: ['3 FAQ', 'Your answer is here'],
            broll: 'Question bubbles · Q card',
            lines: [
              'Today I picked the three most common questions about {T} and I will answer them. If you had a question, the answer is here.',
              '{T} FAQ. Straight answers, no dodging.'
            ]
          },
          tension: {
            label: 'Q1 · Q2', hint: 'The two most-asked questions and short answers',
            onair: ['Q1. Does it really work?', 'Q2. Who is it for?'],
            broll: 'Q&A cards · comment screen capture',
            lines: [
              'Question one: “does this really work?” The answer is “it depends on the conditions.” Let me walk through which ones.',
              'Question two: “who is it for?” There is one standard. Are you in the situation where you need it right now? That is all.'
            ]
          },
          twist: {
            label: 'Q3 · The Hidden Q', hint: 'Beginner question + the one everyone misses',
            onair: ['Q3. Can beginners do it?', 'What if it does not fit?'],
            broll: 'Question card flip · question mark animation',
            lines: [
              'Question three is the most common: “can beginners do it?” The answer is “beginners actually have the advantage.” No habits to unlearn — you start right.',
              'But here is the question most people miss: “what if it is not for me?” Then change right away. Holding on costs more.'
            ]
          },
          deep: {
            label: 'From the Comments', hint: 'One question from the comments',
            onair: ['From the comments', 'This one comes up a lot'],
            broll: 'Comment capture · Q card',
            lines: [
              'One more thing. Another question keeps showing up in the comments: “how much does it cost?” The answer is simpler than you think. Only as much as you need, one at a time. That is the choice that pays off.'
            ]
          },
          payoff: {
            label: 'FAQ Recap', hint: 'One line for each answer',
            onair: ['Conditions · one standard · beginners win', 'All in one line'],
            broll: 'Three-line recap card · check marks',
            lines: [
              'To sum up: real results depend on conditions, one standard is enough, and beginners have the advantage.',
              'So every question about {T} comes down to one line: “check whether it fits your situation first.”'
            ]
          },
          cta: {
            label: 'Subscribe Nudge',
            onair: ['More questions? Comment', 'Subscribe · comment'],
            broll: 'Subscribe button animation · channel logo',
            lines: [
              'If you have more questions, leave them in the comments. I will cover them in the next FAQ. Subscribe and you will see it.',
              'If these answers helped, save this and subscribe so you do not miss the next FAQ.'
            ]
          }
        }
      }
    }
  };

  /* ------------------------------------------------------------------ helpers */
  function hasBatchim(word) {
    const s = String(word || '').trim();
    if (!s) return false;
    const ch = s[s.length - 1];
    const code = ch.charCodeAt(0);
    if (code >= 0xAC00 && code <= 0xD7A3) return (code - 0xAC00) % 28 !== 0;
    if (code >= 0x30 && code <= 0x39) {
      const map = { '0': true, '1': true, '2': false, '3': true, '4': false, '5': false, '6': true, '7': true, '8': true, '9': false };
      return !!map[ch];
    }
    const lower = ch.toLowerCase();
    if (lower === 'l' || lower === 'r') return true;
    return false;
  }

  function josa(word, pair) {
    const parts = pair.split('/');
    const withB = parts[0], noB = parts[1] || parts[0];
    const s = String(word || '').trim();
    const ch = s ? s[s.length - 1].toLowerCase() : '';
    if (pair === '으로/로') {
      if (hasBatchim(s) && ch !== 'l' && ch !== 'r') return '으로';
      return '로';
    }
    return hasBatchim(s) ? withB : noB;
  }

  const TOPIC_RE = /\{T(?::([^}]+))?\}/g;
  function applyTopic(text, topic) {
    return String(text).replace(TOPIC_RE, function (m, pair) {
      return pair ? topic + josa(topic, pair) : topic;
    });
  }

  function hashStr(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function normalizeTopic(t) {
    return String(t == null ? '' : t).replace(/\s+/g, ' ').trim().replace(/^["'“”‘’]+|["'“”‘’]+$/g, '').slice(0, 90);
  }

  function speakUnits(text, lang) {
    const s = String(text || '');
    if (lang === 'ko') return s.replace(/\s+/g, '').length;
    return s.trim().split(/\s+/).filter(Boolean).length;
  }
  function speakRate(lang) { return lang === 'ko' ? 5.0 : 2.5; }

  function round1(n) { return Math.round(n * 10) / 10; }

  /* ------------------------------------------------------------------ timings + cues */
  function splitChunks(text, lang) {
    const max = lang === 'ko' ? 27 : 46;
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return [];
    const sents = clean.match(/[^.!?…]+[.!?…]*\s*/g) || [clean];
    const out = [];
    sents.forEach(function (raw) {
      let s = raw.trim();
      if (!s) return;
      if (s.length <= max) { out.push(s); return; }
      const n = Math.max(2, Math.ceil(s.length / max));
      const target = s.length / n;
      let rest = s;
      for (let k = 0; k < n - 1 && rest.length > max; k++) {
        let best = -1, bestScore = 1e9;
        const lo = Math.max(3, Math.floor(target * 0.5));
        const hi = Math.min(rest.length - 3, Math.ceil(target * 1.5));
        for (let i = lo; i <= hi; i++) {
          const prevCh = rest[i - 1];
          let bonus;
          if (prevCh === ',' || prevCh === '，' || prevCh === '。' || prevCh === '!') bonus = -5;
          else if (prevCh === ' ') bonus = 2;
          else continue;
          const score = Math.abs(i - target) + bonus;
          if (score < bestScore) { bestScore = score; best = i; }
        }
        if (best < 0) best = Math.min(rest.length, Math.round(target));
        out.push(rest.slice(0, best).trim());
        rest = rest.slice(best).trim();
      }
      if (rest) out.push(rest);
    });
    /* merge tiny orphan tails into the previous cue */
    const merged = [];
    out.forEach(function (c) {
      const prev = merged[merged.length - 1];
      const tiny = lang === 'ko' ? c.replace(/\s/g, '').length <= 5 : c.split(/\s+/).length <= 2;
      if (prev && tiny && (prev.length + 1 + c.length) <= max + 8 && !/[.!?…]$/.test(prev)) {
        merged[merged.length - 1] = prev + ' ' + c;
      } else merged.push(c);
    });
    return merged.filter(Boolean);
  }

  function layoutBeats(beats, lang, minSec) {
    const rate = speakRate(lang);
    beats.forEach(function (b) {
      const u = Math.max(4, speakUnits(b.narration, lang));
      b.dur = Math.max(b.key === 'hook' ? 2.6 : 4.0, u / rate);
    });
    let total = beats.reduce(function (a, b) { return a + b.dur; }, 0);
    if (total < minSec) {
      const k = minSec / total;
      beats.forEach(function (b) { b.dur *= k; });
      total = minSec;
    }
    let t = 0;
    beats.forEach(function (b) {
      b.start = round1(t);
      t += b.dur;
      b.end = round1(t);
    });
    return round1(t);
  }

  function buildCues(beats, lang) {
    const cues = [];
    beats.forEach(function (b) {
      const chunks = splitChunks(b.narration, lang);
      if (!chunks.length) return;
      const w = chunks.map(function (c) { return Math.max(1, speakUnits(c, lang)); });
      const sum = w.reduce(function (a, c) { return a + c; }, 0);
      let t = b.start;
      const span = Math.max(0.5, b.end - b.start);
      chunks.forEach(function (c, i) {
        let end = t + span * (w[i] / sum);
        if (i === chunks.length - 1) end = b.end;
        cues.push({ start: Math.round(t * 100) / 100, end: Math.round(end * 100) / 100, text: c });
        t = end;
      });
    });
    return cues;
  }

  function pad(n, w) { return String(n).padStart(w, '0'); }
  function fmtSrtTime(sec) {
    const ms = Math.max(0, Math.round(sec * 1000));
    const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000), s = Math.floor((ms % 60000) / 1000), r = ms % 1000;
    return pad(h, 2) + ':' + pad(m, 2) + ':' + pad(s, 2) + ',' + pad(r, 3);
  }
  function fmtShort(sec) {
    const t = Math.max(0, Math.floor(sec));
    const m = Math.floor(t / 60), s = t % 60;
    return pad(m, 2) + ':' + pad(s, 2);
  }

  function toSRT(script) {
    const cues = script.cues || buildCues(script.beats, script.lang);
    return cues.map(function (c, i) {
      return (i + 1) + '\n' + fmtSrtTime(c.start) + ' --> ' + fmtSrtTime(c.end) + '\n' + c.text + '\n';
    }).join('\n');
  }

  function toChapters(script) {
    return script.beats.map(function (b) {
      return fmtShort(b.start) + ' ' + b.label;
    }).join('\n');
  }

  function uniq(arr) {
    const seen = {};
    return arr.filter(function (x) { if (!x || seen[x]) return false; seen[x] = true; return true; });
  }

  function toHashtags(script) {
    const g = CONTENT[script.genre][script.lang];
    const all = script.topic.replace(/[^\w\uac00-\ud7a3\s]/g, ' ').split(/\s+/).filter(Boolean);
    const toks = all.filter(function (w) { return w.length >= 2; });
    const tTags = [];
    if (all.length) {
      const joined = all.join('');
      if (joined.length <= 14) tTags.push('#' + joined);
      toks.slice(0, 2).forEach(function (w) { tTags.push('#' + w); });
    }
    const base = script.lang === 'ko' ? ['#shorts', '#숏폼', '#쇼츠'] : ['#shorts', '#fyp', '#shortsfeed'];
    return uniq(g.hashtags.split(/\s+/).concat(tTags, base)).join(' ');
  }

  function toSearchTags(script) {
    const g = CONTENT[script.genre][script.lang];
    const toks = script.topic.replace(/[^\w\uac00-\ud7a3\s]/g, ' ').split(/\s+/).filter(function (w) { return w.length >= 2; });
    const extra = script.lang === 'ko' ? ['숏폼', '쇼츠', 'YouTube Shorts', 'TikTok', 'Reels', '무얼굴'] : ['shorts', 'YouTube Shorts', 'TikTok', 'Reels', 'faceless', 'shorts video'];
    const joined = uniq([script.topic].concat(toks, g.tags, extra)).join(', ');
    return joined.length > 480 ? joined.slice(0, 477).replace(/[^,]+$/, '') : joined;
  }

  function pinnedComments(script) {
    const g = CONTENT[script.genre][script.lang];
    return { a: applyTopic(g.pin[0], script.topic), b: applyTopic(g.pin[1], script.topic) };
  }

  /* ------------------------------------------------------------------ generate */
  function buildScript(opts) {
    const lang = opts.lang === 'en' ? 'en' : 'ko';
    const genre = CONTENT[opts.genre] ? opts.genre : 'mystery';
    const pack = opts.pack && PACKS[opts.pack] ? opts.pack : 'none';
    const topic = normalizeTopic(opts.topic);
    const seed = (opts.seed | 0) || 0;
    const hookIndex = Math.min(4, Math.max(0, (opts.hookIndex | 0)));
    const minSec = opts.minSec === 90 ? 90 : 65;
    const L = LABELS[lang];
    const g = CONTENT[genre][lang];
    const rng = mulberry32(hashStr(topic + '|' + genre + '|' + pack + '|' + lang + '|' + seed));

    function pick(arr) { return arr[Math.floor(rng() * arr.length) % arr.length]; }

    const hooks = g.hooks.map(function (h, i) {
      return { type: HOOK_TYPES[i], text: applyTopic(h, topic) };
    });
    const hookText = hooks[hookIndex].text;

    const hookBeat = {
      key: 'hook', label: L.hook, hint: L.hint.hook,
      narration: hookText,
      onair: [hookText.length > 26 && lang === 'ko' ? hookText.slice(0, 25) + '…' : (hookText.length > 48 && lang === 'en' ? hookText.slice(0, 46) + '…' : hookText)],
      broll: L.hookBroll
    };

    const src = pack !== 'none' ? PACKS[pack][lang].beats : g.beats;
    const order = ['setup', 'tension', 'twist', 'deep', 'payoff', 'cta'];
    const beats = [hookBeat];
    order.forEach(function (key) {
      if (key === 'deep' && minSec < 90) return;
      const def = src[key];
      if (!def) return;
      const line = pick(def.lines);
      beats.push({
        key: key,
        label: def.label || L[key],
        hint: def.hint || L.hint[key],
        narration: applyTopic(line, topic),
        onair: [applyTopic(pick(def.onair), topic)],
        broll: def.broll || ''
      });
    });

    const total = layoutBeats(beats, lang, minSec);
    const script = {
      topic: topic, genre: genre, pack: pack, lang: lang, seed: seed, hookIndex: hookIndex, minSec: minSec,
      hooks: hooks, beats: beats, total: total
    };
    script.cues = buildCues(beats, lang);
    script.charCount = beats.reduce(function (a, b) { return a + b.narration.replace(/\s+/g, '').length; }, 0);
    script.wordCount = beats.reduce(function (a, b) { return a + b.narration.trim().split(/\s+/).filter(Boolean).length; }, 0);
    script.hashtags = toHashtags(script);
    script.searchTags = toSearchTags(script);
    script.pinned = pinnedComments(script);
    script.chapters = toChapters(script);
    script.srt = toSRT(script);
    return script;
  }

  function generate(opts) {
    const base = buildScript(opts);
    // always keep an English twin (used for PRO dual-language .srt + language toggle)
    const otherLang = base.lang === 'ko' ? 'en' : 'ko';
    const twin = buildScript(Object.assign({}, opts, { lang: otherLang }));
    base.twin = twin;
    twin.twin = null;
    return base;
  }

  function recount(script) {
    /* recompute timings / cues / srt after manual narration edits */
    const total = layoutBeats(script.beats, script.lang, script.minSec);
    script.total = total;
    script.cues = buildCues(script.beats, script.lang);
    script.charCount = script.beats.reduce(function (a, b) { return a + b.narration.replace(/\s+/g, '').length; }, 0);
    script.wordCount = script.beats.reduce(function (a, b) { return a + b.narration.trim().split(/\s+/).filter(Boolean).length; }, 0);
    script.chapters = toChapters(script);
    script.srt = toSRT(script);
    return script;
  }

  /* ------------------------------------------------------------------ BYOK (optional) */
  function byokPrompt(topic, genre, lang, minSec) {
    const g = CONTENT[genre][lang];
    const L = LABELS[lang];
    const keys = ['setup', 'tension', 'twist', 'payoff', 'cta'];
    if (minSec === 90) keys.splice(3, 0, 'deep');
    const ko = lang === 'ko';
    const sys = ko
      ? '당신은 얼굴 없는 숏폼(YouTube Shorts·TikTok·Reels) 전문 대본 작가입니다. 과장된 사실을 지어내지 말고, 시청자의 시선을 첫 3초에 붙잡는 구어체 한국어 대본을 씁니다.'
      : 'You are a scriptwriter for faceless short-form video (YouTube Shorts, TikTok, Reels). Do not invent fake facts. Write punchy, spoken-style English scripts that hook in the first 3 seconds.';
    const user = (ko
      ? '주제: ' + topic + '\n장르: ' + g.name + '\n목표 길이: ' + minSec + '초 이상 (한국어 약 ' + Math.round(minSec * 5) + '자 이상)\n\n'
      : 'Topic: ' + topic + '\nGenre: ' + g.name + '\nTarget length: ' + minSec + 's+ (about ' + Math.round(minSec * 2.5) + ' words)\n\n')
      + 'Return ONLY valid JSON, no markdown fences:\n{"hooks":[5 strings, each a different 3-second hook angle], "beats":{' + keys.map(function (k) { return '"' + k + '":"narration"'; }).join(', ') + '}}\n'
      + 'Beat purpose: ' + keys.map(function (k) { return k + ' = ' + L[k]; }).join('; ');
    return { system: sys, user: user, keys: keys };
  }

  function parseJsonLoose(text) {
    let s = String(text || '').trim();
    s = s.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
    const a = s.indexOf('{'), b = s.lastIndexOf('}');
    if (a >= 0 && b > a) s = s.slice(a, b + 1);
    return JSON.parse(s);
  }

  async function callBYOK(cfg) {
    /* cfg: {provider:'gemini'|'openai', key, model, topic, genre, lang, minSec} */
    const p = byokPrompt(cfg.topic, cfg.genre, cfg.lang || 'ko', cfg.minSec || 65);
    if (cfg.provider === 'gemini') {
      const model = cfg.model || 'gemini-2.5-flash';
      const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(cfg.key);
      const res = await fetch(url, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: p.system }] },
          contents: [{ role: 'user', parts: [{ text: p.user }] }],
          generationConfig: { temperature: 0.9, responseMimeType: 'application/json' }
        })
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      const text = (((data.candidates || [])[0] || {}).content || {}).parts.map(function (x) { return x.text || ''; }).join('');
      return parseJsonLoose(text);
    }
    if (cfg.provider === 'openai') {
      const model = cfg.model || 'gpt-4o-mini';
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + cfg.key },
        body: JSON.stringify({
          model: model, temperature: 0.9,
          response_format: { type: 'json_object' },
          messages: [{ role: 'system', content: p.system }, { role: 'user', content: p.user }]
        })
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      const text = (((data.choices || [])[0] || {}).message || {}).content || '';
      return parseJsonLoose(text);
    }
    throw new Error('provider');
  }

  function applyBYOK(script, data) {
    if (data && Array.isArray(data.hooks) && data.hooks.length) {
      for (let i = 0; i < 5 && i < data.hooks.length; i++) {
        if (typeof data.hooks[i] === 'string' && data.hooks[i].trim()) {
          script.hooks[i] = { type: HOOK_TYPES[i], text: data.hooks[i].trim() };
        }
      }
      const hi = Math.min(script.hookIndex, script.hooks.length - 1);
      script.beats[0].narration = script.hooks[hi].text;
    }
    if (data && data.beats) {
      script.beats.forEach(function (b) {
        if (b.key !== 'hook' && typeof data.beats[b.key] === 'string' && data.beats[b.key].trim()) {
          b.narration = data.beats[b.key].trim();
        }
      });
    }
    recount(script);
    script.byok = true;
    script.hashtags = toHashtags(script);
    script.searchTags = toSearchTags(script);
    script.chapters = toChapters(script);
    script.srt = toSRT(script);
    return script;
  }

  /* ------------------------------------------------------------------ exports */
  root.SH = {
    VERSION: VERSION,
    HOOK_TYPES: HOOK_TYPES,
    GENRE_LIST: GENRE_LIST,
    PACK_LIST: PACK_LIST,
    CONTENT: CONTENT,
    PACKS: PACKS,
    LABELS: LABELS,
    generate: generate,
    buildScript: buildScript,
    recount: recount,
    toSRT: toSRT,
    toChapters: toChapters,
    toHashtags: toHashtags,
    toSearchTags: toSearchTags,
    pinnedComments: pinnedComments,
    splitChunks: splitChunks,
    fmtShort: fmtShort,
    fmtSrtTime: fmtSrtTime,
    josa: josa,
    applyTopic: applyTopic,
    normalizeTopic: normalizeTopic,
    byokPrompt: byokPrompt,
    callBYOK: callBYOK,
    applyBYOK: applyBYOK
  };
})(typeof window !== 'undefined' ? window : this);
