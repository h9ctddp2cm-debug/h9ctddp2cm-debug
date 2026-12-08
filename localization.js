(function () {
  'use strict';

  const LANG_ZH = 'zh-Hant';
  const LANG_EN = 'en';
  let currentLanguage = LANG_ZH;
  let applying = false;
  let observer = null;
  const OBSERVER_OPTIONS = {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['aria-label', 'title', 'placeholder', 'alt']
  };
  const originalText = new WeakMap();
  const originalAttributes = new WeakMap();

  /*
   * Patient- and therapist-facing copy used outside the existing PILOT_TEXT
   * research dictionary. Keep complete phrases here so English reads naturally;
   * the smaller phrase table below handles values assembled at runtime.
   */
  const EN = {
    '仁濟醫院職業治療部':'Yan Chai Hospital Occupational Therapy Department',
    '中風上肢訓練':'Stroke Upper-limb Training',
    '中風上肢復康訓練':'Stroke Upper-limb Rehabilitation Training',
    '港式神功修煉':'Hong Kong Kung Fu Training',
    '欲要成功，必先勤功！':'Success comes from diligent practice!',
    '選擇 Level':'Choose a level',
    '請選擇 Level 開始修煉':'Choose a level to begin training',
    '請選擇 Level':'Choose a level',
    '膊頭屈曲 30–60°':'Shoulder flexion 30–60°',
    '膊頭屈曲 60° 或以上':'Shoulder flexion 60° or above',
    '拿杯 (active shoulder flexion)':'Hold a cup (active shoulder flexion)',
    '雙手舉棒 (active-assisted shoulder flexion)':'Lift the bar with both hands (active-assisted shoulder flexion)',
    '小試牛刀':'A First Taste of Skill',
    '初現曙光，神功開竅':'The first glimmer: the skill awakens',
    '大鵬展翅':'The Great Roc Spreads Its Wings',
    '舉高膊頭，生龍活虎':'Raise the shoulder, full of vigour',
    '如來神掌':'Palm of the Buddha',
    '揮灑自如，大開大合':'Free and flowing, open and close',
    '登峰造極':'Reaching the Summit',
    '終極境界，彈指神通':'The ultimate realm: mastery at the fingertips',
    '頒發參與嘉許狀':'Issue certificate of participation',
    '完成十天訓練後由治療師開啟，A4 橫向列印，姓名及日期手寫':'Opened by the therapist after the ten-day programme; print on A4 landscape and hand-write the name and date',
    '必須由職業治療師選擇 FTHUE Level；本網站不作診斷或自動分級':'An occupational therapist must select the FTHUE level. This website does not diagnose or assign a level automatically.',
    '桌面承托訓練':'Supported tabletop training',
    '患臂桌面承托｜由中線向患側外滑，再返回':'Affected arm supported on the table: slide outward from midline, then return',
    '桌面肩水平外展：向外，再返回':'Tabletop shoulder horizontal abduction: outward, then return',
    '試玩':'Trial',
    '訓練':'Training',
    '訓練＋錄影':'Training + recording',
    '詳情':'Details',
    '患側前臂放在桌面承托，由中線向患側外滑':'Support the affected forearm on the table and slide from midline toward the affected side.',
    '返回中線後，才開始下一次':'Return to midline before starting the next repetition.',
    '鏡頭只追蹤治療師選定的患側手臂；不會自動判定 FTHUE Level':'The camera tracks only the affected arm selected by the therapist; it does not assign an FTHUE level.',
    '肩屈曲 30–60°':'Shoulder flexion 30–60°',
    '患臂離桌｜個人化主動活動範圍':'Affected arm off the table; personalised active range',
    '主動肩屈曲 30–60°':'Active shoulder flexion 30–60°',
    '患臂離開桌面，每個物件均由 0° 穩定起步':'Keep the affected arm off the table. Every object begins from a stable 0° position.',
    '治療師選擇 30°／40°／50°／60° 目標':'The therapist selects a 30°/40°/50°/60° target.',
    '角度只屬相機訓練估算；FTHUE Level 必須由職業治療師選擇':'Angles are camera estimates for training only; the FTHUE level must be selected by an occupational therapist.',
    '肩屈曲 60° 或以上':'Shoulder flexion 60° or above',
    '患臂離桌｜個人化高位主動活動':'Affected arm off the table; personalised high-range activity',
    '主動肩屈曲 60° 或以上':'Active shoulder flexion 60° or above',
    '慢慢主動抬高手臂至治療師選定的 60° 或以上目標':'Slowly raise the arm actively to the therapist-selected target of 60° or above.',
    '相機不量度抓握或捏力；FTHUE Level 必須由職業治療師選擇':'The camera does not measure grip or pinch force; an occupational therapist must select the FTHUE level.',
    '患手握放練習':'Affected-hand grasp and release',
    '伸手 → 輕握 → 張手':'Reach → gently grasp → open hand',
    '輕握放':'Gentle grasp and release',
    '坐在椅子或輪椅，手臂離開桌面':'Sit in a chair or wheelchair with the arm off the table.',
    '伸出患手 → 輕輕合手 → 張開手':'Reach with the affected hand → gently close → open.',
    '空手模擬，不拿實物':'Practise without holding a real object.',
    '身體保持正中，避免過度側彎':'Keep the trunk centred and avoid excessive side bending.',
    '患手捏放練習':'Affected-hand pinch and release',
    '伸手 → 輕捏 → 張開手指':'Reach → light pinch → open fingers',
    '三種玩法：頭三指輕捏／衫夾／筷子':'Three modes: three-finger pinch, clothes peg, or chopsticks.',
    '伸出患手 → 手指輕捏 → 張開手指':'Reach with the affected hand → lightly pinch → open the fingers.',
    '衫夾':'Clothes peg',
    '筷子':'Chopsticks',
    '研究模式（Pilot Study）':'Research mode (Pilot Study)',
    '訓練由仁濟醫院職業治療師鄧姑娘設計，網頁由 AI 協助製作':'Training designed by Ms Tang, Occupational Therapist, Yan Chai Hospital. Website created with AI assistance.',
    '圖片來源 / Image credits':'Image credits',
    '選擇遊戲':'Choose a game',
    '返回主頁':'Back to home',
    '檯面肩水平外展':'Tabletop shoulder horizontal abduction',
    '患側前臂承托，由中線向患側外滑，再返回中線':'Support the affected forearm and slide from midline toward the affected side, then return.',
    '向患側外滑；返回中線後再開始下一次':'Slide toward the affected side; return to midline before the next repetition.',
    '向患側外滑':'Slide outward to the affected side',
    '好！返回中線':'Good! Return to the centre',
    '患手返回中線':'Return the affected hand to the centre',
    '患手置中':'Affected hand at centre',
    '準備向外滑':'Get ready to slide outward',
    '荃灣街景':'Tsuen Wan scenes',
    '點心':'Dim sum',
    '抹窗':'Window wiping',
    '保齡':'Bowling',
    '洗麻雀':'Mahjong washing',
    '拍卡':'Tap card',
    '自動輪替':'Auto rotate',
    '按下可顯示／隱藏':'Tap to show or hide',
    '請由職業治療師選擇 FTHUE Level':'Ask an occupational therapist to select the FTHUE level.',
    '動作示範':'Movement demonstration',
    '患側方向':'Affected side',
    '請選擇':'Please select',
    '左患側':'Left affected side',
    '右患側':'Right affected side',
    '訓練方式':'Training method',
    '患臂主動':'Active affected arm',
    '主動':'Active',
    '雙手持 1 磅棍（主動輔助）':'Both hands on a 1 lb stick (active-assisted)',
    '患臂自行抬高｜Lift with affected arm':'Lift with the affected arm',
    '雙手握棍，健手協助｜Hold stick with both hands; unaffected hand assists':'Hold the stick with both hands; the unaffected hand assists',
    '患臂主動肩屈曲｜Active affected-arm shoulder flexion':'Active affected-arm shoulder flexion',
    '雙手持 1 lb 棍主動輔助｜Active-assisted with both hands on a 1 lb stick':'Active-assisted with both hands on a 1 lb stick',
    '雙手持 1 lb 棍':'Both hands with a 1 lb stick',
    '患臂自行抬高':'Raise the affected arm independently.',
    '肩屈曲目標':'Shoulder-flexion target',
    '目標':'Target',
    '治療師詳情':'Therapist details',
    '相機角度只供遊戲控制，並非量角器 ROM，亦不作診斷或自動 FTHUE 分級。':'The camera angle controls the game only. It is not goniometric ROM and does not diagnose or assign an FTHUE level.',
    '任務':'Task',
    '患臂肩屈曲功能任務':'Affected-arm shoulder-flexion functional tasks',
    '患臂主動抬高手臂，把物件運送到功能目標':'Actively raise the affected arm and transport the object to the functional target.',
    '患手三點捏握功能任務':'Affected-hand tripod-pinch tasks',
    '患手三指張開、輕捏拿起、移動，再張開放下':'Open the affected thumb, index and middle fingers; lightly pinch to pick up, move, then reopen to release.',
    '三指張開 → 輕捏拿起 → 移動 → 張開放下':'Open three fingers → light pinch to pick up → move → reopen to release',
    '患手三指張開，輕捏拿起花材，移到花瓶，再張開放下':'Open the affected three fingers, lightly pinch to pick up a flower, move it to the vase, then reopen to release.',
    '患手三指張開，輕捏拿起點心，移到飯碗，再張開放下':'Open the affected three fingers, lightly pinch to pick up dim sum, move it to the rice bowl, then reopen to release.',
    '患手三指張開，輕捏拿起衣物，移到晾衫繩，再張開放下':'Open the affected three fingers, lightly pinch to pick up the garment, move it to the drying line, then reopen to release.',
    '患手三指張開，輕捏拿起啤牌，移到相同花色，再張開放下':'Open the affected three fingers, lightly pinch to pick up the card, move it to the matching suit, then reopen to release.',
    '患手三指張開，輕捏拿起麻雀，移到相同圖案，再張開放下':'Open the affected three fingers, lightly pinch to pick up the mahjong tile, move it to the matching pattern, then reopen to release.',
    '患手三指張開，輕捏拿起食材，移到目標，再張開放下':'Open the affected three fingers, lightly pinch to pick up the ingredient, move it to the target, then reopen to release.',
    '患手三指張開、輕捏拿起；移到飯碗，再張開放下':'Open the affected three fingers and lightly pinch to pick up; move to the rice bowl, then reopen to release.',
    '患手三指張開、輕捏拿起；移到晾衫繩，再張開放下':'Open the affected three fingers and lightly pinch to pick up; move to the drying line, then reopen to release.',
    '患手三指輕捏拿起點心，移到飯碗，再張開放下':'Lightly tripod-pinch with the affected hand to pick up dim sum, move it to the rice bowl, then reopen to release.',
    '患手三指輕捏拿起衣物，移到晾衫繩，再張開放下':'Lightly tripod-pinch with the affected hand to pick up the garment, move it to the drying line, then reopen to release.',
    '三指張開 → 輕捏拿起 → 移動 → 張開放下；只偵測已選患手':'Open three fingers → light pinch to pick up → move → reopen to release; selected affected hand only.',
    '筷子點心':'Chopstick Dim Sum',
    '衣夾晾衫':'Cloth-Peg Laundry',
    '插花':'Flower Arranging',
    '啤牌':'Playing Cards',
    '麻雀':'Mahjong',
    '每舉一下摸一隻牌，摸齊就食糊':'Each lift draws one tile. Complete the hand to win.',
    '每舉一下揭一張牌，五張睇牌型':'Each lift reveals one card. Five cards show the hand.',
    '洗衫晾衫':'Laundry Day',
    // v149 佈置聖誕樹（Level 3/4）
    '佈置聖誕樹':'Decorate the Christmas Tree',
    '每舉一下掛一件：圍燈飾、掛飾物、放禮物，最後放大星星上樹頂':'Each lift hangs one item: lights, ornaments, presents, then the big star on top.',
    '佈置好嘅聖誕樹，樹頂有粒大星星，樹底有禮物':'A decorated Christmas tree with a big star on top and presents underneath',
    '聖誕主題：開':'Christmas theme: On',
    '聖誕主題：關':'Christmas theme: Off',
    '舉高隻手，掛聖誕飾物':'Raise your arm to hang a Christmas ornament',
    '先幫聖誕樹圍上燈飾！':'First, put lights around the tree!',
    '跟住掛上聖誕波同公仔！':'Next, hang the baubles and figures!',
    '樹底放埋聖誕禮物！':'Put the presents under the tree!',
    '最後放埋粒大星星上樹頂！':'Finally, put the big star on top!',
    '舉高隻手，圍一圈燈飾':'Raise your arm to add a ring of lights',
    '舉高隻手，掛一件飾物':'Raise your arm to hang an ornament',
    '舉高隻手，放一份禮物':'Raise your arm to place a present',
    '舉高隻手，升高粒星星':'Raise your arm to raise the star',
    '圍一圈燈飾':'Add a ring of lights',
    '掛一件飾物':'Hang an ornament',
    '放一份禮物':'Place a present',
    '升高粒星星':'Raise the star',
    '嘩，越嚟越靚喎！':'Wow, it looks better and better!',
    '好有聖誕氣氛呀！':'It feels like Christmas!',
    '好多禮物呀，多謝你！':'So many presents. Thank you!',
    '聖誕快樂！':'Merry Christmas!',
    '好靚呀！':'So pretty!',
    '好嘢！':'Nice!',
    '繼續加油！':'Keep going!',
    '啱晒位！':'Right on the spot!',
    '放低隻手抖一抖。':'Put your hand down and rest.',
    '休息一陣，放低隻手。':'Take a short rest. Put your hand down.',
    '休息一陣，放低隻手':'Rest. Put your hand down',
    '放低隻手抖一抖':'Put your hand down and rest',
    '做得好，再佈置多一棵。':'Well done. Let us decorate one more tree.',
    '仲有少少時間。':'There is a little time left.',
    '仲有少少時間':'There is a little time left',
    '幫隔離棵細聖誕樹掛星星。':'Hang some stars on the small tree next to it.',
    '掛星星':'Hang stars',
    '聖誕樹佈置好喇，聖誕快樂！':'The Christmas tree is ready. Merry Christmas!',
    '開燈喇，一齊影相！':'Lights on. Let us take a picture together!',
    '時間到喇，聖誕樹開燈！':'Time is up. Lights on!',
    // v149 佈置聖誕樹（Level 5）
    '揸拳頭攞起飾物，擺上聖誕樹，打開隻手就掛好':'Make a fist to pick up an ornament, put it on the tree, and open your hand to hang it.',
    '揸拳頭，攞燈飾':'Make a fist to pick up the lights',
    '打開隻手，掛燈飾':'Open your hand to hang the lights',
    '掛好喇！':'Well done!',
    '放好喇！':'Well done!',
    // v150 佈置聖誕樹（Level 6）
    '捏住攞起飾物，擺上聖誕樹，等一等就掛好':'Pinch to pick up an ornament, put it on the tree, and wait a moment for it to hang.',
    '攞燈飾':'Pick up the lights',
    '掛燈飾':'Hang the lights',
    '攞飾物':'Pick up an ornament',
    '掛飾物':'Hang an ornament',
    '掛禮物':'Hang a present',
    '掛大星星':'Hang the big star',
    '攞燈飾。':'Pick up the lights.',
    '攞飾物。':'Pick up an ornament.',
    '攞禮物。':'Pick up a present.',
    '攞星星。':'Pick up the star.',
    '攞大星星。':'Pick up the big star.',
    '放鬆隻手，休息一陣':'Relax your hand and rest',
    '放鬆隻手，休息一陣。':'Relax your hand and rest.',
    '休息一陣，放鬆隻手':'Rest. Relax your hand',
    '休息一陣，放鬆隻手。':'Take a short rest. Relax your hand.',
    '聖誕樹佈置好喇，聖誕快樂！放鬆隻手，休息一陣。':'The Christmas tree is ready. Merry Christmas! Relax your hand and rest.',
    '患手揸住復康夾或者手指練習器。捏住攞起飾物，一直捏住擺上聖誕樹，等一等就會自動掛好（鬆開亦可掛好）；每個階段之後放鬆隻手休息':'Hold therapy tongs or a finger exerciser in the affected hand. Pinch to pick up an ornament, keep pinching while you put it on the tree, and it hangs after a moment (letting go also hangs it). Relax the hand after each stage.',
    '捏住攞起飾物 → 一直捏住擺上聖誕樹 → 等一等自動掛好':'Pinch to pick up → keep pinching to the tree → it hangs after a moment',
    '患手揸住復康夾或者手指練習器入鏡。慢慢鬆開、捏住幾次。':'Bring the affected hand holding the tongs or finger exerciser into view. Slowly let go and pinch a few times.',
    '請慢慢鬆開同捏住幾次。':'Slowly let go and pinch a few times.',
    '而家捏住。':'Now pinch.',
    '香港遊':'Hong Kong Tour',
    '到站落車，舉起望遠鏡睇風景，望清楚就影到一張風景卡':'Arrive, lift the binoculars to see the view, and collect a scenery card.',
    '望遠鏡同三張香港風景卡':'Binoculars and three Hong Kong scenery cards',
    '揭開緊嘅蒸籠同五籠點心':'A steamer being opened and five baskets of dim sum',
    '舉手揭蒸籠，睇下今籠係咩點心；同屋企人剔滿點心紙就埋單':'Lift to open each steamer and see which dim sum it is. Tick off the order sheet with your family, then pay the bill.',
    '洗衫、晾衫、摺衫、入衣櫃，每舉一下做一件':'Wash, hang, fold and store. Each lift handles one garment.',
    '衫量':'Load size',
    '少（3 件）':'Small (3 garments)',
    '中（4 件）':'Medium (4 garments)',
    '多（6 件）':'Large (6 garments)',
    '約 19 次抬手':'About 19 lifts',
    '約 25 次抬手':'About 25 lifts',
    '約 37 次抬手':'About 37 lifts',
    '相機估算，只供參考':'Camera estimate, for reference only',
    '今日要洗衫':'Laundry day',
    '抬高手，將衫放入洗衣機':'Lift your arm: put a garment into the washer',
    '抬高手，撳掣開機':'Lift your arm: press the start button',
    '抬高手，攞出洗衣機啲衫':'Lift your arm: take the clothes out of the washer',
    '洗好喇，攞去露台晾':'Washed. Out to the balcony',
    '抬高手，將衫晾上竹':'Lift your arm: hang a garment on the pole',
    '抬高手，將衫收落嚟':'Lift your arm: take a garment down',
    '收晒衫，入房摺衫':'All collected. Inside to fold',
    '抬高手，摺好一件衫':'Lift your arm: fold a garment',
    '抬高手，將摺好嘅衫放入衣櫃':'Lift your arm: put a folded garment into the wardrobe',
    '全部收好晒！好叻呀！':'All put away. Well done!',
    '煮蛋炒飯':'Cook Egg Fried Rice',
    '主動抬高手臂，把虛擬花材運送到花瓶':'Actively raise the arm and transport the virtual flowers to the vase.',
    '主動抬高手臂運送 → 把花材放入花瓶':'Actively raise the arm to transport → place the flowers in the vase',
    '主動抬高手臂，把虛擬啤牌運送到相同花色的牌堆':'Actively raise the arm and transport the virtual card to the matching suit pile.',
    '主動抬高手臂運送 → 把啤牌放到相同花色':'Actively raise the arm to transport → match the playing-card suit',
    '主動抬高手臂，把虛擬麻雀運送到相同圖案的位置':'Actively raise the arm and transport the virtual mahjong tile to the matching pattern.',
    '主動抬高手臂運送 → 把麻雀放到相同圖案':'Actively raise the arm to transport → match the mahjong pattern',
    '主動抬高手臂運送，依照步驟完成虛擬蛋炒飯':'Actively raise the arm to transport and follow the steps to complete the virtual egg fried rice.',
    '主動抬高手臂運送 → 依照步驟煮蛋炒飯':'Actively raise the arm to transport → follow the egg-fried-rice steps',
    '手持真實筷子（三指輕捏），肩屈曲到目標，虛擬筷子夾起點心，放入飯碗':'Hold real chopsticks with a three-finger pinch; flex the shoulder to the target and the virtual chopsticks pick up dim sum and place it in the rice bowl.',
    '手持筷子 → 主動肩屈曲到目標 → 移到飯碗':'Hold the chopsticks → actively flex the shoulder to the target → move to the rice bowl',
    '手持真實膠衣夾（三指輕捏），肩屈曲到目標，虛擬衣夾夾起衣物，晾上晾衫繩':'Hold a real plastic cloth peg with a three-finger pinch; flex the shoulder to the target and the virtual peg clips the garment onto the drying line.',
    '手持衣夾 → 主動肩屈曲到目標 → 移到晾衫繩':'Hold the cloth peg → actively flex the shoulder to the target → move to the drying line',
    '手持真實筷子（三指輕捏），肩屈曲到目標，虛擬筷子將點心放入飯碗':'Hold real chopsticks with a three-finger pinch; flex the shoulder to the target and the virtual chopsticks place dim sum in the rice bowl.',
    '手持真實膠衣夾（三指輕捏），肩屈曲到目標，虛擬衣夾將衣物晾上晾衫繩':'Hold a real plastic cloth peg with a three-finger pinch; flex the shoulder to the target and the virtual peg hangs the garment on the drying line.',
    '肩屈曲運送':'Shoulder-flexion transport',
    '蝦餃點心，代表筷子點心任務':'Har gao dim sum, representing the Chopstick Dim Sum task',
    '上衣待晾，代表衣夾晾衫任務':'A shirt awaiting hanging, representing the Cloth-Peg Laundry task',
    '手持筷子，主動抬高手臂把點心運送到飯碗':'Hold the chopsticks and actively raise the arm to transport the dim sum to the rice bowl.',
    '手持衣夾，主動抬高手臂把衣物運送到晾衫繩':'Hold the cloth peg and actively raise the arm to transport the garment to the drying line.',
    '手持筷子，主動肩屈曲至治療師選定的目標':'Hold the chopsticks and actively flex the shoulder to the therapist-selected target.',
    '手持筷子（三指輕捏）→主動肩屈曲到目標→移到飯碗；不識別真實筷子，不偵測抓放':'Hold chopsticks (three-finger pinch) → actively flex the shoulder to the target → move to the rice bowl; the site does not identify the real chopsticks or detect grasp/release.',
    '手持衣夾，主動肩屈曲至治療師選定的目標':'Hold the cloth peg and actively flex the shoulder to the therapist-selected target.',
    '手持衣夾（三指輕捏）→主動肩屈曲到目標→移到晾衫繩；不識別真實衣夾，不偵測開合':'Hold the cloth peg (three-finger pinch) → actively flex the shoulder to the target → move to the drying line; the site does not identify the real peg or detect opening/closing.',
    '筷子點心偵測患手食指＋中指開合；衣夾晾衫偵測患手三點捏握開合；肩屈曲控制運送':'Chopstick Dim Sum detects opening and closing of the affected index and middle fingers; Cloth-Peg Laundry detects affected-hand tripod opening and closing; shoulder flexion controls transport.',
    '患手食指及中指稍伸直打開筷子，稍屈曲夾起點心；肩屈曲運送，到飯碗再伸直放下':'Slightly extend the affected index and middle fingers to open the chopsticks, then slightly flex them to pick up dim sum; use shoulder flexion to transport it, then extend the fingers to release it into the rice bowl.',
    '兩個工具任務只偵測已選患手的指定手指開合；肩屈曲控制運送。網頁不識別實體工具，亦不量度握力或捏力；由治療師全程監督。':'The two tool tasks detect only the specified opening and closing gesture of the selected affected hand; shoulder flexion controls transport. The site does not identify physical tools or measure grip or pinch force; therapist supervision is required throughout.',
    '可選插花、筷子點心、衣夾晾衫、啤牌、麻雀或煮蛋炒飯。筷子點心偵測已選患手食指＋中指開合；衣夾晾衫偵測已選患手三點捏握開合；肩屈曲控制運送。網頁不識別實體工具，亦不量度握力或捏力。':'Choose Flower Arranging, Chopstick Dim Sum, Cloth-Peg Laundry, Playing Cards, Mahjong, or Cook Egg Fried Rice. Chopstick Dim Sum detects opening and closing of the selected affected index and middle fingers; Cloth-Peg Laundry detects selected affected-hand tripod opening and closing; shoulder flexion controls transport. The site does not identify physical tools or measure grip or pinch force.',
    '患手食指及中指伸直打開、屈曲夾起；肩屈曲運送，到飯碗再伸直放下':'Extend the affected index and middle fingers to open, flex them to pick up, use shoulder flexion to transport, then extend again to release into the rice bowl.',
    '食指＋中指稍伸直打開 → 稍屈曲夾起 → 肩屈曲運送 → 再伸直放下；只偵測已選患手':'Slightly extend index + middle fingers to open → slightly flex to pick up → shoulder flexion to transport → extend again to release; selected affected hand only.',
    '患手三點捏握張開衣夾、輕捏夾起；肩屈曲運送，到晾衫繩再張開放下':'Use an affected-hand tripod grasp to open the peg, lightly close to pick up, use shoulder flexion to transport, then open again to release at the drying line.',
    '三點捏握張開 → 輕捏夾起 → 肩屈曲運送 → 再張開放下；只偵測已選患手':'Open with a tripod grasp → lightly close to pick up → shoulder flexion to transport → open again to release; selected affected hand only.',
    '開始前確認（FTHUE Level 6）':'Pre-session check (FTHUE Level 6)',
    '坐穩；患臂離桌，主動抬高手臂完成運送。':'Sit steady; keep the affected arm off the table and actively raise it to complete the transport.',
    '先選擇功能活動；筷子點心或衣夾晾衫才使用真實工具。':'Choose a functional activity first; only Chopstick Dim Sum and Cloth-Peg Laundry use a real tool.',
    '治療師全程監督；如使用實體工具，確認拿法正確。':'The therapist supervises throughout and confirms correct handling when a physical tool is used.',
    '選擇功能活動 → 主動抬高手臂運送 → 完成任務':'Choose a functional activity → actively raise the arm to transport → complete the task',
    '患臂手持真實衣夾，主動抬高手臂把衣物運送到晾衫繩':'The affected arm holds a real cloth peg and raises to transport the garment to the drying line.',
    '患臂手持真實筷子，主動抬高手臂把點心運送到飯碗':'The affected arm holds real chopsticks and raises to transport the dim sum to the rice bowl.',
    '坐在椅子或輪椅，患臂離開桌面':'Sit in a chair or wheelchair with the affected arm off the table.',
    '選好功能活動後即可開始，不需選擇肩屈曲角度':'Choose a functional activity and begin without selecting a shoulder-flexion angle.',
    '六個功能活動：插花／筷子點心／衣夾晾衫／啤牌／麻雀／煮蛋炒飯':'Six functional activities: Flower Arranging, Chopstick Dim Sum, Cloth-Peg Laundry, Playing Cards, Mahjong, and Cook Egg Fried Rice.',
    '筷子點心／衣夾晾衫使用真實工具；其餘為虛擬活動':'Chopstick Dim Sum and Cloth-Peg Laundry use real tools; the other activities are virtual.',
    '玩法':'Interaction mode',
    '空手（三指）':'Bare hand (three fingers)',
    '夾仔':'Clothes peg',
    '偵測三指輕捏':'Detect a light three-finger pinch',
    '偵測手部開合':'Detect visible hand opening and closing',
    '食指尖停留':'Hold the index fingertip still',
    '訓練模式':'Training mode',
    '單一任務':'Single task',
    '雙重任務':'Dual task',
    '遊戲時間':'Game duration',
    '目標保持':'Target hold',
    '物件停留':'Object dwell',
    '不用保持':'No hold',
    '字體大小':'Text size',
    '細':'Small',
    '中':'Medium',
    '大':'Large',
    '特大':'Extra large',
    '相機校準':'Camera calibration',
    '開始追蹤':'Start tracking',
    '相機：橫放，患側前斜約 30–45°；軀幹及全臂入鏡。':'Camera: landscape orientation, about 30–45° in front of the affected side; keep the trunk and whole arm in view.',
    '相機：患側前斜約 45°；肩、肘、腕及桌面入鏡。':'Camera: about 45° in front of the affected side; keep the shoulder, elbow, wrist and tabletop in view.',
    '相機：患手及手指入鏡。':'Camera: keep the affected hand and fingers in view.',
    '← 返回':'← Back',
    '← 設定':'← Settings',
    '← 遊戲':'← Games',
    '開始前安全確認':'Pre-session safety check',
    '職業治療師選定訓練':'Therapist-selected training',
    '治療師全程監督。':'Therapist supervision is required throughout.',
    '開始前由治療師核對':'Therapist checks before starting',
    '先試 3 次':'Practise three times first',
    '隨時休息／停止':'Rest or stop at any time',
    '慢、穩、不追求次數':'Move slowly and steadily; do not chase repetitions',
    '治療師已核對並全程監督':'The therapist has checked and will supervise throughout',
    '繼續':'Continue',
    '返回':'Back',
    '輔助訓練工具；不可取代治療師評估。':'Training aid only; not a substitute for therapist assessment.',
    '尚未偵測':'Not detected',
    '鏡頭對準':'Align with camera',
    '左右反轉':'Mirror horizontally',
    '偵測範圍（綠框）':'Detection area (green box)',
    '病人坐喺綠框入面。框外嘅人唔會被追蹤。':'Seat the patient inside the green box. People outside the box are not tracked.',
    '左邊界':'Left edge',
    '右邊界':'Right edge',
    '還原預設（中間 76%）':'Reset to default (middle 76%)',
    '顯示速度':'Show speed',
    '關（預設）':'Off (default)',
    '開（顯示）':'On (show)',
    '偵測範圍左邊界':'Detection area left edge',
    '偵測範圍右邊界':'Detection area right edge',
    '開咗之後，遊戲畫面左下角會顯示每秒幀數、追蹤時間同鏡頭解像度。':'When on, the bottom-left corner of the game shows frames per second, tracking time and camera resolution.',
    '○ 偵測':'○ Detection',
    '○ 張手':'○ Open hand',
    '○ 輕合手':'○ Gently close hand',
    '校準重點':'Calibration notes',
    '未能啟動相機':'Unable to start the camera',
    '重新嘗試':'Try again',
    '返回上一頁':'Back to previous page',
    '開始遊戲 ▶':'Start game ▶',
    '遊戲規則':'Game instructions',
    '讀完自動開始':'Starts automatically after the instructions',
    '立即開始 ▶':'Start now ▶',
    '動作示範':'Movement demo',
    '無聲錄影中 · 不錄頭部':'Silent recording · head excluded',
    '重試自動偵測':'Retry automatic detection',
    '取消自動標記':'Cancel automatic calibration',
    '屈肘':'Flexed',
    '伸肘':'Extended',
    '外展':'Outward',
    '已記錄屈肘起點':'Flexed start captured',
    '已記錄伸肘終點':'Extended end captured',
    '肩水平外展範圍':'Horizontal-abduction range',
    '治療師詳細資料 / Therapist details':'Therapist details',
    '得分':'Score',
    '正確':'Correct',
    '拿取':'Pickups',
    '完成次數':'Lifts done',
    '自拍':'Selfie',
    '白色背景':'White',
    '切換至自拍背景':'Switch to selfie background',
    '切換至白色背景':'Switch to white background',
    '達標':'Targets reached',
    '時間':'Time',
    '指令':'Instruction',
    '點心 → 同款碟':'Dim sum → matching dish',
    '目標：紅色圓形':'Target: red circle',
    '患者有回應':'Patient responded',
    '沒有回應':'No response',
    '休息':'Rest',
    '暫停／休息':'Pause / Rest',
    '暫停或休息':'Pause or rest',
    '放下雙手，放鬆肩膀。':'Lower both arms and relax the shoulders.',
    '放下雙手、放鬆肩膀。':'Lower both arms and relax the shoulders.',
    '患者已準備好，繼續訓練':'Patient is ready; continue training',
    '暫停':'Paused',
    '患者已準備好，繼續':'Patient is ready; continue',
    '停止這一節':'Stop this session',
    '停止這一節？':'Stop this session?',
    '停止後會安全結束這一節，相機會關閉；已記錄的資料不會自動匯出或消失。':'Stopping safely ends this session and turns off the camera. Recorded data will not be exported or deleted automatically.',
    '患者要求停止':'Participant requested stop',
    '身體狀況（治療師記錄）':'Physical condition (therapist record)',
    '疲勞':'Fatigue',
    '技術或追蹤問題':'Technical or tracking issue',
    '其他原因':'Other reason',
    '取消，繼續訓練':'Cancel and continue training',
    '治療師觀察記錄（人手確認）':'Therapist observation record (manual confirmation)',
    '肩膊抬高':'Shoulder elevation',
    '軀幹傾斜':'Trunk lean',
    '疼痛':'Pain',
    '手指愈握愈緊':'Increasing finger flexion',
    '有效連續成功 0/15':'Valid success streak 0/15',
    '追蹤／校準問題，本次不計':'Tracking/calibration issue; this attempt is not counted',
    '治療師參考':'Therapist guidance',
    '本程式不會自動評估 FTHUE 級別，也不會自行更改級別；是否調整須由治療師確認。':'This program does not assess or change the FTHUE level automatically. Any adjustment requires therapist confirmation.',
    '接受建議並更新訓練級別':'Accept recommendation and update training level',
    '不接受，維持現有級別':'Decline and keep current level',
    '← 返回':'← Back',
    '代償觀察':'Compensation',
    'Ⅱ 暫停':'Ⅱ Pause',
    '關音樂':'Stop music',
    '播音樂':'Play music',
    '背景音樂':'Background music',
    '停止':'Stop',
    '訓練完成':'Training complete',
    '總得分':'Total score',
    '正確次數':'Correct',
    '總拿取次數':'Total pickups',
    '準確率':'Accuracy',
    '再玩一次':'Repeat session',
    '即時動作回看':'Movement review',
    '不錄頭部 · 未自動上傳':'Head excluded · not uploaded',
    '影片只暫存在本頁。下載後請按研究方案及機構私隱要求處理。':'The video remains temporarily on this page. After downloading, handle it according to the study protocol and institutional privacy requirements.',
    '下載／儲存影片':'Download/save video',
    '刪除影片':'Delete video',
    '未重評':'Not reassessed',
    '完成，可納入分析':'Completed; include in analysis',
    '篩選不合格':'Screening failure',
    '排除／無效紀錄':'Excluded/invalid record',
    '相機估算訓練紀錄':'Camera-estimated training record',
    '茶樓飲茶':'Tea house',
    '荃灣街景相片':'Tsuen Wan street scenes',
    '荃灣保齡球場':'Tsuen Wan Bowling Alley',
    '點心遊戲顯示模式':'Dim sum display mode',
    '模擬茶樓':'Simulated teahouse',
    '看到自己':'See yourself',
    '抬高患側上肢到目標角度，保齡球就會滾上球道，撞冧全部樽':'Lift the affected arm to the target angle and the bowling ball rolls down the lane, knocking over all the pins',
    '球樽':'Pins',
    '肩前屈抬臂':'Shoulder-flexion arm lift',
    '懷舊荃灣保齡球場木球道同十個保齡球樽':'Retro Tsuen Wan bowling alley wooden lane with ten pins',
    '抹窗擦霧':'Window wiping',
    '保齡球':'Bowling ball',
    '巴士拍卡':'Bus card tap',
    '衣物分類':'Laundry sorting',
    '洗衫':'Laundry',
    '晾衫':'Hang the laundry',
    '飲茶':'Yum cha',
    '點心分類':'Dim sum sorting',
    '夾點心':'Pick up dim sum',
    '雪櫃收納':'Fridge storage',
    '將買返嚟嘅餸菜逐樣放入雪櫃':'Put the groceries into the fridge one by one',
    '雪櫃':'Fridge',
    '啤牌分類':'Playing-card sorting',
    '啤牌':'Playing Cards',
    '麻雀':'Mahjong',
    '煮蛋炒飯':'Cook Egg Fried Rice',
    '插花':'Flower Arranging',
    '容易':'Easy',
    '最容易':'Easiest',
    '容易至中等':'Easy to moderate',
    '中等':'Moderate',
    '難度':'Difficulty',
    '簡單':'Easy',
    '難':'Hard',
    '先放鬆':'Relax first',
    '放鬆':'Relax',
    '移到目的地':'Move to the target',
    '鬆開':'Let go',
    '中等至較難':'Moderate to challenging',
    '研究情境':'Research scenario',
    '等待偵測手部':'Waiting for hand detection',
    '手放鏡頭前':'Place the hand in front of the camera',
    '等待鏡頭':'Waiting for camera',
    '等待新相機畫面':'Waiting for a new camera frame',
    '請讓已選患側肩、肘及軀幹入鏡':'Keep the selected affected shoulder, elbow and trunk in view',
    '患側：左手臂':'Affected arm: left',
    '患側：右手臂':'Affected arm: right',
    '找起點':'Finding start',
    '現在':'Current',
    '中線拿取 → 肩屈曲至治療師選定的 30–60° 目標':'Start at the midline → raise the arm to the therapist-selected 30–60° target',
    '中線拿取 → 肩屈曲至治療師選定的 60° 或以上目標':'Start at the midline → raise the arm to the therapist-selected target of 60° or above',
    '肩屈曲追蹤未就緒':'Shoulder tracking is not ready',
    '肩屈曲模組未載入':'Shoulder-flexion module unavailable',
    '同一相機影像只會計算一次':'Each camera frame is counted once only',
    '已拿起':'Picked up',
    '保持停住':'Hold still',
    '已放下':'Released',
    '完成':'Complete',
    '移到目標':'Move to the target',
    '停在同款目標':'Hold over the matching target',
    '移動食指':'Move the index finger',
    '再抬高 · 保持':'Raise a little higher and hold',
    '好！':'Good!',
    '保持舉高':'Keep the arm raised',
    '慢慢返回':'Return slowly',
    '到起點':'Return to the start',
    '抬高至':'Raise to',
    '已放開':'Released',
    '舉高隻手，打保齡':'Raise your arm to bowl',
    '舉高隻手，射籃':'Raise your arm to shoot the ball',
    '舉高隻手，買餸':'Raise your arm to shop',
    '舉高隻手，用望遠鏡睇風景':'Raise your arm to look through the binoculars',
    '舉高隻手，揭開蒸籠':'Raise your arm to open the steamer',
    '舉高隻手，攞點心':'Raise your arm to take the dim sum',
    '舉高隻手，洗衫晾衫':'Raise your arm to do the laundry',
    '舉高隻手，揭牌':'Raise your arm to turn a card',
    '舉高隻手，摸牌':'Raise your arm to draw a tile',
    '放低隻手，再嚟下一個':'Lower your arm, then on to the next one',
    '兩隻手揸住支棍':'Hold the stick with both hands',
    '放低支棍，再嚟下一個':'Lower the stick, then on to the next one',
    '慢慢嚟，唔使急':'Take your time, no rush',
    '慢慢嚟':'Take your time',
    '揸一下握力器':'Squeeze the hand exerciser once',
    '再放鬆隻手':'Then relax your hand',
    '咁就計一次':'That counts as one',
    '睇上面要邊款點心':'Check the dim sum shown at the top',
    '筷子尖指住佢，等一等':'Point the chopstick tips at it and wait a moment',
    '夾去隻碟，等一等':'Carry it to the plate and wait a moment',
    '筷子尖指住點心':'Point the chopstick tips at the dim sum',
    '等一等，就夾起':'Wait a moment to pick it up',
    '隻手去着燈嗰度':'Move your hand to the lit spot',
    '擺到目的地，等一等':'Carry it to the place and wait a moment',
    '擺到目的地，放鬆':'Carry it to the place and relax',
    '放鬆，就掛好':'Relax and it hangs up',
    '捏住，攞燈飾':'Pinch to pick up the lights',
    '鬆開，掛燈飾':'Let go to hang the lights',
    '擺去着燈嗰度':'Carry it to the lit spot',
    '捏住衣夾，攞起件衫':'Pinch the peg and pick up a garment',
    '舉高，擺去衫架':'Raise it to the rack',
    '等一等，就掛好':'Wait a moment and it hangs up',
    '睇上面要邊隻花':'Check the suit shown at the top',
    '三隻手指，捏起張牌':'Use three fingers to pinch a card',
    '揀一組牌':'Choose a group of tiles',
    '三隻手指，捏起佢':'Use three fingers to pinch it',
    '擺去放牌區，等一等':'Carry it to the drop area and wait a moment',
    '三隻手指，捏起枝花':'Use three fingers to pinch a flower',
    '擺去花瓶':'Carry it to the vase',
    '等一等，就放低':'Wait a moment and it is put down',
    '揸拳頭，攞起張牌':'Make a fist to pick up a card',
    '揸拳頭，攞起佢':'Make a fist to pick it up',
    '擺去放牌區，打開隻手':'Carry it to the drop area and open your hand',
    '揸拳頭，攞起枝花':'Make a fist to pick up a flower',
    '擺入花瓶':'Put it in the vase',
    '打開隻手，放低':'Open your hand to put it down',
    '揸拳頭，攞起件衫':'Make a fist to pick up a garment',
    '擺入同色嘅籃':'Put it in the basket of the same colour',
    '揸拳頭，攞起食物':'Make a fist to pick up the food',
    '擺入着燈嗰格':'Put it in the lit compartment',
    '擺入雪櫃':'Put it in the fridge',
    '揸拳頭，攞起點心':'Make a fist to pick up a dim sum',
    '擺去同款嗰籠':'Carry it to the matching steamer',
    '睇邊個想食乜':'See who would like which dim sum',
    '擺去佢度，打開隻手':'Take it to them and open your hand',
    '筷子尖指住點心，等一等':'Point the chopsticks at the dim sum and wait a moment',
    '夾去佢度，等一等':'Carry it to them and wait a moment',
    '拿起點心，送到想食的家人面前。':'Pick up the dim sum and take it to the family member who would like it.',
    '攞住，擺去放牌區。':'Got it. Carry it to the drop area.',
    '攞住，擺去花瓶。':'Got it. Carry it to the vase.',
    '攞住，擺去衫架。':'Got it. Carry it to the rack.',
    '攞住，擺過去。':'Got it. Carry it over.',
    '攞住。擺去放牌區，打開隻手。':'Got it. Carry it to the drop area and open your hand.',
    '攞住。擺入花瓶，打開隻手。':'Got it. Put it in the vase and open your hand.',
    '攞住。擺入同色嘅籃，打開隻手。':'Got it. Put it in the basket of the same colour and open your hand.',
    '攞住。擺過去，打開隻手。':'Got it. Carry it over and open your hand.',
    '打開隻手':'Open your hand',
    '擺去放牌區':'Carry it to the drop area',
    '擺過去，放鬆衣夾':'Carry it over, then relax the peg',
    '新一局。揀一組牌，擺去放牌區。':'New round. Choose a group of tiles and carry it to the drop area.',
    '食糊！':'Winning hand!',
    '完成一輪，升級喇！':'Round complete. Level up!',
    '將件衫放入同色嘅籃。':'Put the garment in the basket of the same colour.',
    '未放入籃，再試過。':'Not in a basket yet. Try again.',
    '將枝花插入花瓶。':'Put the flower in the vase.',
    '插好喇，好靚！可以寫個名，下載留念。':'Lovely arrangement! You can add your name and download it.',
    '插好喇，好靚！':'Lovely arrangement!',
    '買完餸返嚟喇！放入着燈嗰格。':'Back from shopping! Put it in the lit compartment.',
    '買完餸返嚟喇！將啲嘢放入雪櫃。':'Back from shopping! Put the food in the fridge.',
    '舉高啲，停住。':'A little higher, and hold.',
    '舉住唔好放。':'Keep it up.',
    '有動物阻住，搬開佢。':'An animal is in the way. Move it aside.',
    '蛋炒飯煮好喇！好叻呀！':'The egg fried rice is ready! Well done!',
    '啲飯抓鬆喇':'Rice loosened',
    '打好蛋喇':'Eggs beaten',
    '蛋同飯撈勻喇':'Egg and rice mixed',
    '洗好蔥喇':'Spring onion washed',
    '切好蔥花喇':'Spring onion chopped',
    '個鑊熱喇':'Wok is hot',
    '落咗油喇':'Oil added',
    '啲飯落鑊喇':'Rice is in the wok',
    '落咗鹽喇':'Salt added',
    '落咗蔥花喇':'Spring onion added',
    '熄咗火喇':'Heat is off',
    '上碟喇':'Served',
    '一齊舉高支棍':'Raise the stick together',
    '夠晒力！':'Good strength!',
    '師傅級喎！':'Like a master!',
    '放牌區':'Drop area',
    '等一等':'Wait a moment',
    '捏住':'Pinch it',
    '捏起':'Pinch it',
    '夾住':'Hold it with the chopsticks',
    '夾實':'Hold it firmly with the chopsticks',
    '揸實':'Squeeze it firmly',
    '鬆開筷子':'Release the chopsticks',
    '舉高隻手':'Lift your arm',
    '揸拳頭':'Make a fist',
    '放手':'Let go',
    '上齊喇，多謝晒！':'All served. Thank you!',
    '擺去着燈嗰個架。':'Put it on the lit rack.',
    '慢慢嚟，先搬開隻動物。':'Take your time. First, move the animal away.',
    '返到屋企喇，而家煮蛋炒飯。':'Back home. Now cook egg fried rice.',
    '返到屋企喇，而家煮蛋炒飯！':'Back home. Now cook egg fried rice!',
    '煮好一碟喇，放鬆隻手，休息一陣。':'One plate done. Relax your hand and rest.',
    '想再煮，就揸一下。攰就休息。':'To cook again, squeeze once. If you are tired, rest.',
    '休息一陣':'Rest for a moment',
    '想再煮？揸一下':'Cook again? Squeeze once',
    '揸一下':'Squeeze once',
    '揸一下 → 放鬆 ＝ 1 次':'Squeeze → relax = 1',
    '少（13 下）':'Less (13)',
    '中（22 下）':'Medium (22)',
    '多（35 下）':'More (35)',
    '香港遊：差少少就影到第一張風景卡，下次繼續。':'Hong Kong tour: almost got the first scenery card. Continue next time.',
    '攞起一件衫，放入洗衣機':'Pick up a garment and put it into the washer',
    '攞起洗衣機入面件衫，放返入衫籃':'Pick up a garment in the washer and put it back into the basket',
    '攞起一件衫，晾上竹':'Pick up a garment and hang it on the pole',
    '攞起竹上面件衫，收入衫籃':'Pick up a garment on the pole and put it into the basket',
    '攞起一件衫，放上枱摺好':'Pick up a garment and put it on the table to fold',
    '攞起摺好嘅衫，放入衣櫃':'Pick up a folded garment and put it into the wardrobe',
    '洗緊衫，放低隻手休息一陣':'Washing. Lower your arm and rest',
    '太陽出嚟喇，放低隻手休息一陣':'The sun is out. Lower your arm and rest',
    '鏡頭對緊…':'Camera getting ready…',
    '鏡頭對緊…（可將「左右手檢查」設為「關」）':'Camera getting ready… (the left/right hand check can be switched off)',
    '已重設 · 鏡頭對緊…':'Reset · camera getting ready…',
    '鏡頭重新連接緊…':'The camera is reconnecting…',
    '鏡頭要影到成隻手：部機可以擺遠少少。':'The camera needs to see the whole hand: the device can be placed a little further away.',
    '鏡頭重新連接緊':'The camera is reconnecting',
    '提提姑娘：呢部機搵唔到廣東話語音，指示可能會用其他語音讀出。':'Note for therapist: no Cantonese voice was found on this device. Instructions may be read in another voice.',
    '放手比較困難，先休息一陣':'Releasing is difficult. Rest for a moment',
    '做得好！':'Well done!',
    '繼續加油！':'Keep going!',
    '繼續努力！':'Keep it up!',
    '手勢好準！':'Great aim!',
    '好穩陣！':'Nice and steady!',
    '好叻呀！':'Great job!',
    '好嘢！':'Great!',
    '慢慢來':'Take your time',
    '新一局。':'New round.',
    '新一輪。':'New round.',
    '相機':'Camera',
    '遊戲':'Game',
    '設定':'Settings',
    '主頁':'Home'
    ,'語言':'Language'
    ,'選擇語言':'Choose language'
    ,'繁體中文':'繁體中文'
    ,'主動肩屈曲 (Active shoulder flexion)':'Active shoulder flexion'
    ,'主動輔助肩屈曲 (Active-assisted shoulder flexion)':'Active-assisted shoulder flexion'
    ,'肩屈曲動作示範：患者以患手持杯，在三十至六十度範圍內重複抬高手臂':'Shoulder-flexion demonstration: the patient holds one cup in the affected hand and repeatedly raises the arm through the 30–60° range.'
    ,'肩屈曲動作示範：患者以患手持杯，由六十度或以上重複抬高手臂':'Shoulder-flexion demonstration: the patient holds one cup in the affected hand and repeatedly raises the arm from 60° or above.'
    ,'主動輔助肩屈曲示範：患者雙手持黃色彈性阻力棒，在三十至六十度範圍內重複抬高手臂':'Active-assisted shoulder-flexion demonstration: the patient holds a yellow flexible resistance bar with both hands and repeatedly raises the arms through the 30–60° range.'
    ,'主動輔助肩屈曲示範：患者雙手持黃色彈性阻力棒，由六十度或以上重複抬高手臂':'Active-assisted shoulder-flexion demonstration: the patient holds a yellow flexible resistance bar with both hands and repeatedly raises the arms from 60° or above.'
  };

  const PHRASES = [
    [' 分鐘', ' minutes'], ['秒', ' sec'], ['款', ' games'], ['目標 ', 'Target '],
    ['顯示 ', 'Show '], ['已清潔 ', 'Cleaned '], ['訓練級別', 'training level'],
    ['患側', 'affected side'], ['左', 'left'], ['右', 'right'], ['患者', 'patient'],
    ['治療師', 'therapist'], ['相機估算', 'camera-estimated'], ['相機', 'camera'],
    ['肩屈曲', 'shoulder flexion'], ['肩水平外展', 'horizontal shoulder abduction'],
    ['手肘', 'elbow'], ['手腕', 'wrist'], ['手臂', 'arm'], ['雙手', 'both hands'],
    ['張開', 'open'], ['輕捏', 'light pinch'], ['輕握', 'gentle grasp'],
    ['放下', 'release'], ['拿起', 'pick up'], ['返回', 'back'], ['開始', 'start'],
    ['繼續', 'continue'], ['停止', 'stop'], ['完成', 'complete'], ['成功', 'success'],
    ['偵測', 'detection'], ['校準', 'calibration'], ['記錄', 'record'],
    ['遊戲', 'game'], ['訓練', 'training'], ['目標', 'target'], ['物件', 'object'],
    ['同款', 'matching'], ['時間', 'time'], ['得分', 'score'], ['正確', 'correct'],
    ['次', ''], ['慢慢', 'slowly'], ['保持', 'hold'], ['抬高', 'raise'],
    ['屈肘', 'flex elbow'], ['伸肘', 'extend elbow'], ['向前', 'forward'],
    ['向外', 'outward'], ['中央', 'centre'], ['準備', 'ready'], ['等待', 'waiting'],
    ['請', 'please '], ['未能', 'unable to '], ['已', ''], ['不', 'not ']
  ];

  function stripDuplicateBilingual(value) {
    const text = String(value == null ? '' : value);
    const parts = text.split(/｜|\s\/\s/);
    if (parts.length > 1 && /[A-Za-z]{3}/.test(parts.slice(1).join(' '))) return parts[0].trim();
    return text;
  }

  function translateToEnglish(value) {
    const source = stripDuplicateBilingual(value);
    if (!source || !/[\u3400-\u9fff]/.test(source)) return source;
    if (EN[source]) return EN[source];
    let out = source;
    Object.keys(EN).sort((a, b) => b.length - a.length).forEach((key) => {
      if (out.includes(key)) out = out.split(key).join(EN[key]);
    });
    PHRASES.forEach(([zh, en]) => { if (out.includes(zh)) out = out.split(zh).join(en); });
    out = out.replace(/(\d+(?:\.\d+)?)\s*分鐘/g, '$1 minutes')
      .replace(/(\d+(?:\.\d+)?)\s*秒/g, '$1 sec')
      .replace(/[。；，]/g, (mark) => ({'。':'. ','；':'; ','，':', '}[mark]))
      .replace(/\s+/g, ' ').trim();
    if (/[\u3400-\u9fff]/.test(out)) {
      const fallback = source.length <= 12 ? 'Follow the instruction' : 'Follow the on-screen instruction.';
      return fallback;
    }
    return out;
  }

  function text(zh, en) {
    if (currentLanguage === LANG_EN) return en || translateToEnglish(zh);
    return stripDuplicateBilingual(zh);
  }

  function rememberAttributes(element) {
    if (originalAttributes.has(element)) return originalAttributes.get(element);
    const values = {};
    ['aria-label', 'title', 'placeholder', 'alt'].forEach((name) => {
      if (element.hasAttribute && element.hasAttribute(name)) values[name] = element.getAttribute(name);
    });
    originalAttributes.set(element, values);
    return values;
  }

  function applyNode(root) {
    if (!root) return;
    const nodes = [];
    if (root.nodeType === Node.TEXT_NODE) nodes.push(root);
    else if (root.nodeType === Node.ELEMENT_NODE || root.nodeType === Node.DOCUMENT_NODE) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          const parent = node.parentElement;
          if (!parent || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(parent.tagName)) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      while (walker.nextNode()) nodes.push(walker.currentNode);
    }
    nodes.forEach((node) => {
      if (!originalText.has(node)) originalText.set(node, node.nodeValue);
      const source = originalText.get(node);
      node.nodeValue = currentLanguage === LANG_EN ? translateToEnglish(source) : stripDuplicateBilingual(source);
    });
    const elements = root.nodeType === Node.ELEMENT_NODE
      ? [root, ...root.querySelectorAll('*')]
      : [...document.querySelectorAll('*')];
    elements.forEach((element) => {
      const attrs = rememberAttributes(element);
      Object.entries(attrs).forEach(([name, source]) => {
        element.setAttribute(name, currentLanguage === LANG_EN ? translateToEnglish(source) : stripDuplicateBilingual(source));
      });
    });
  }

  function apply(root) {
    const shouldResume = observer && document.body;
    if (shouldResume) observer.disconnect();
    applying = true;
    try {
      applyNode(root || document);
      if (observer) observer.takeRecords();
    } finally {
      applying = false;
      if (shouldResume) observer.observe(document.body, OBSERVER_OPTIONS);
    }
  }

  function updateMenu() {
    const button = document.getElementById('languageButton');
    const menu = document.getElementById('languageMenu');
    const english = currentLanguage === LANG_EN;
    document.documentElement.lang = english ? 'en' : LANG_ZH;
    document.documentElement.dataset.appLanguage = currentLanguage;
    if (button) {
      button.setAttribute('aria-label', english ? 'Choose language' : '選擇語言');
      button.title = english ? 'Language' : '語言';
    }
    if (menu) {
      menu.querySelectorAll('[data-language]').forEach((option) => {
        const selected = option.dataset.language === currentLanguage;
        option.classList.toggle('selected', selected);
        option.setAttribute('aria-checked', selected ? 'true' : 'false');
      });
    }
  }

  function closeMenu() {
    const button = document.getElementById('languageButton');
    const menu = document.getElementById('languageMenu');
    if (menu) menu.hidden = true;
    if (button) button.setAttribute('aria-expanded', 'false');
  }

  function setLanguage(language) {
    const next = language === LANG_EN ? LANG_EN : LANG_ZH;
    if (next === currentLanguage) {
      updateMenu();
      apply(document);
      return;
    }
    currentLanguage = next;
    updateMenu();
    apply(document);
    window.dispatchEvent(new CustomEvent('ychlanguagechange', { detail: { language: currentLanguage } }));
  }

  function init() {
    currentLanguage = LANG_ZH;
    updateMenu();
    apply(document);
    const button = document.getElementById('languageButton');
    const menu = document.getElementById('languageMenu');
    if (button && menu) {
      button.addEventListener('click', (event) => {
        event.stopPropagation();
        const willOpen = menu.hidden;
        menu.hidden = !willOpen;
        button.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        if (willOpen) menu.querySelector('[aria-checked="true"]')?.focus();
      });
      menu.addEventListener('click', (event) => {
        const option = event.target.closest('[data-language]');
        if (!option) return;
        setLanguage(option.dataset.language);
        closeMenu();
        button.focus();
      });
      document.addEventListener('click', (event) => {
        if (!event.target.closest('.language-switcher')) closeMenu();
      });
      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') { closeMenu(); button.focus(); }
      });
    }
    if (window.CanvasRenderingContext2D && !CanvasRenderingContext2D.prototype.__ychLanguagePatched) {
      const originalFillText = CanvasRenderingContext2D.prototype.fillText;
      const originalStrokeText = CanvasRenderingContext2D.prototype.strokeText;
      CanvasRenderingContext2D.prototype.fillText = function (value, ...args) {
        return originalFillText.call(this, currentLanguage === LANG_EN ? translateToEnglish(value) : stripDuplicateBilingual(value), ...args);
      };
      CanvasRenderingContext2D.prototype.strokeText = function (value, ...args) {
        return originalStrokeText.call(this, currentLanguage === LANG_EN ? translateToEnglish(value) : stripDuplicateBilingual(value), ...args);
      };
      Object.defineProperty(CanvasRenderingContext2D.prototype, '__ychLanguagePatched', { value: true });
    }
    observer = new MutationObserver((mutations) => {
      if (applying) return;
      mutations.forEach((mutation) => {
        if (mutation.type === 'characterData') {
          originalText.set(mutation.target, mutation.target.nodeValue);
          apply(mutation.target);
        }
        if (mutation.type === 'attributes') {
          const element = mutation.target;
          const values = originalAttributes.get(element) || {};
          values[mutation.attributeName] = element.getAttribute(mutation.attributeName);
          originalAttributes.set(element, values);
          apply(element);
        }
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.TEXT_NODE || node.nodeType === Node.ELEMENT_NODE) apply(node);
        });
      });
    });
    observer.observe(document.body, OBSERVER_OPTIONS);
  }

  window.YCHLanguage = {
    LANG_ZH, LANG_EN,
    get language() { return currentLanguage; },
    isEnglish() { return currentLanguage === LANG_EN; },
    text, translateToEnglish, apply, setLanguage, closeMenu
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
