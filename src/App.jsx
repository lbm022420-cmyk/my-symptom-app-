import { useState, useEffect, useRef } from "react";

// ── Data ──────────────────────────────────────────────────────────
const BODY_PARTS = {
  head:{label:"머리",x:160,y:28,w:52,h:52,rx:26},neck:{label:"목",x:172,y:82,w:28,h:22,rx:8},
  leftShoulder:{label:"왼쪽 어깨",x:105,y:102,w:48,h:28,rx:12},rightShoulder:{label:"오른쪽 어깨",x:219,y:102,w:48,h:28,rx:12},
  chest:{label:"가슴",x:148,y:104,w:76,h:52,rx:10},abdomen:{label:"복부",x:148,y:158,w:76,h:48,rx:10},
  lowerBack:{label:"허리",x:148,y:208,w:76,h:36,rx:10},
  leftArm:{label:"왼쪽 팔",x:92,y:132,w:30,h:80,rx:12},rightArm:{label:"오른쪽 팔",x:250,y:132,w:30,h:80,rx:12},
  leftHand:{label:"왼손 손가락",x:80,y:213,w:52,h:30,rx:10,isDigit:true,digitType:"finger"},
  rightHand:{label:"오른손 손가락",x:240,y:213,w:52,h:30,rx:10,isDigit:true,digitType:"finger"},
  leftThigh:{label:"왼쪽 허벅지",x:148,y:248,w:34,h:70,rx:12},rightThigh:{label:"오른쪽 허벅지",x:190,y:248,w:34,h:70,rx:12},
  leftKnee:{label:"왼쪽 무릎",x:148,y:320,w:34,h:28,rx:10},rightKnee:{label:"오른쪽 무릎",x:190,y:320,w:34,h:28,rx:10},
  leftLeg:{label:"왼쪽 종아리",x:148,y:350,w:30,h:60,rx:10},rightLeg:{label:"오른쪽 종아리",x:192,y:350,w:30,h:60,rx:10},
  leftFoot:{label:"왼발 발가락",x:136,y:411,w:52,h:30,rx:12,isDigit:true,digitType:"toe"},
  rightFoot:{label:"오른발 발가락",x:184,y:411,w:52,h:30,rx:12,isDigit:true,digitType:"toe"},
};
const FINGERS=[{id:"thumb",label:"엄지"},{id:"index",label:"검지"},{id:"middle",label:"중지"},{id:"ring",label:"약지"},{id:"pinky",label:"소지"}];
const TOES=[{id:"bigtoe",label:"엄지"},{id:"2nd",label:"2번째"},{id:"3rd",label:"3번째"},{id:"4th",label:"4번째"},{id:"5th",label:"새끼"}];
const DIGIT_SYMPTOMS={
  finger:[{id:"numbness",label:"저림·무감각"},{id:"sharp",label:"전기처럼 따끔"},{id:"swelling",label:"붓기·열감"},{id:"stiff",label:"구부리기 어려움"},{id:"color",label:"색 변화·창백함"},{id:"ache",label:"욱신거림·쑤심"}],
  toe:[{id:"numbness",label:"저림·무감각"},{id:"sharp",label:"콕콕 찌르는 통증"},{id:"swelling",label:"붓기·열감"},{id:"burning",label:"타는 느낌"},{id:"ache",label:"욱신거림"},{id:"nail",label:"발톱 통증"}],
};
const DIGIT_CONDITIONS={
  finger:{
    thumb:{numbness:{title:"손목터널증후군 / 레이노 증후군",conditions:["손목터널증후군","레이노 증후군","경추 신경근병증"],description:"엄지·검지·중지 저림이 함께 오면 손목터널증후군 가능성이 높아요. 야간에 손이 저려 잠에서 깨는 증상이 특징이에요.",urgency:"medium",tip:"손목을 꺾은 자세를 피하고 야간 손목 보호대를 착용해 보세요."},sharp:{title:"드퀘르벵 건초염 / 통풍",conditions:["드퀘르벵 건초염","통풍","엄지 관절염"],description:"엄지 찌르는 통증은 스마트폰 과사용으로 인한 건초염이나 통풍이 원인일 수 있어요.",urgency:"medium",tip:"엄지를 많이 쓰는 동작을 줄이고 찜질해 보세요."},swelling:{title:"통풍 / 류마티스 관절염",conditions:["통풍","류마티스 관절염","건초염"],description:"엄지 관절 붓기와 열감은 통풍이나 류마티스 관절염의 초기 신호예요.",urgency:"high",tip:"갑작스럽게 붓고 빨개지면 내과·류마티스 진료를 받으세요."},stiff:{title:"방아쇠 수지 / 관절염",conditions:["방아쇠 수지","엄지 관절염","류마티스 관절염"],description:"엄지가 걸리거나 구부리기 어려운 증상은 방아쇠 수지의 전형적인 증상이에요.",urgency:"medium",tip:"정형외과에서 건초 주사나 물리치료를 받을 수 있어요."},color:{title:"레이노 증후군",conditions:["레이노 증후군","말초동맥질환","버거병"],description:"추울 때 하얗게 또는 파랗게 변하면 레이노 증후군일 가능성이 높아요.",urgency:"medium",tip:"추운 환경을 피하고 장갑을 착용하세요."},ache:{title:"엄지 관절염 / 건초염",conditions:["엄지 CMC 관절염","드퀘르벵 건초염"],description:"엄지 욱신거림은 관절 마모나 건초 염증이 원인인 경우가 많아요.",urgency:"low",tip:"온찜질과 스트레칭이 도움이 돼요."}},
    index:{numbness:{title:"손목터널증후군",conditions:["손목터널증후군","경추 신경근병증","레이노 증후군"],description:"검지 저림은 손목터널증후군에서 가장 흔하게 나타나요.",urgency:"medium",tip:"손목 중립 자세를 유지하고 반복 작업을 줄여보세요."},sharp:{title:"건초염 / 류마티스 관절염",conditions:["굴곡건 건초염","류마티스 관절염","통풍"],description:"검지의 찌르는 통증은 건초 염증이나 관절 염증이 원인이에요.",urgency:"medium",tip:"손가락을 무리하게 쓰는 동작을 줄이세요."},swelling:{title:"류마티스 관절염 / 통풍",conditions:["류마티스 관절염","통풍"],description:"아침 뻣뻣함과 함께 붓는다면 류마티스 관절염의 초기 신호일 수 있어요.",urgency:"high",tip:"아침 뻣뻣함이 1시간 이상 지속되면 류마티스 내과를 방문하세요."},stiff:{title:"방아쇠 수지",conditions:["방아쇠 수지","류마티스 관절염"],description:"손가락이 굽혀지거나 펴질 때 걸리는 느낌은 방아쇠 수지의 증상이에요.",urgency:"medium",tip:"정형외과에서 진단을 받아보세요."},color:{title:"레이노 증후군",conditions:["레이노 증후군","말초동맥질환"],description:"색 변화는 혈관 수축으로 인한 레이노 현상일 수 있어요.",urgency:"medium",tip:"스트레스와 추위를 피하세요."},ache:{title:"건초염 / 과사용",conditions:["굴곡건 건초염","과사용 증후군"],description:"반복적인 손 작업 후 욱신거림은 건초 과사용이 원인이에요.",urgency:"low",tip:"충분한 휴식과 냉찜질이 도움이 돼요."}},
    middle:{numbness:{title:"손목터널증후군",conditions:["손목터널증후군","정중신경 압박"],description:"중지 저림은 손목터널증후군에서 엄지·검지와 함께 자주 나타나요.",urgency:"medium",tip:"밤에 손이 저리면 손목터널증후군 가능성이 높아요."},sharp:{title:"건초염",conditions:["건초염","류마티스 관절염"],description:"찌르는 통증은 건초 염증이 흔한 원인이에요.",urgency:"low",tip:"스트레칭과 휴식이 도움이 돼요."},swelling:{title:"류마티스 관절염",conditions:["류마티스 관절염","통풍"],description:"중지 관절 붓기는 류마티스 관절염의 초기 신호일 수 있어요.",urgency:"high",tip:"아침 뻣뻣함 동반 시 류마티스 내과 진료를 받으세요."},stiff:{title:"방아쇠 수지",conditions:["방아쇠 수지","관절염"],description:"걸리는 느낌은 건초 문제예요.",urgency:"medium",tip:"정형외과 진료를 받으세요."},color:{title:"레이노 증후군",conditions:["레이노 증후군"],description:"혈관 수축으로 인한 색 변화예요.",urgency:"medium",tip:"추위를 피하고 장갑을 착용하세요."},ache:{title:"건초염",conditions:["건초염"],description:"반복 사용으로 인한 염증이에요.",urgency:"low",tip:"휴식과 찜질이 도움이 돼요."}},
    ring:{numbness:{title:"척골신경 포착 / 팔꿈치 터널증후군",conditions:["척골신경 포착","팔꿈치 터널증후군","경추 신경근병증"],description:"약지 저림은 팔꿈치 안쪽 척골신경 압박이 원인인 경우가 많아요.",urgency:"medium",tip:"팔꿈치를 오래 구부린 자세를 피하세요."},sharp:{title:"건초염",conditions:["건초염","류마티스 관절염"],description:"찌르는 통증은 건초 염증이나 관절 문제예요.",urgency:"low",tip:"손가락 사용을 줄이고 휴식을 취하세요."},swelling:{title:"류마티스 관절염 / 통풍",conditions:["류마티스 관절염","통풍"],description:"약지 관절 붓기는 류마티스 관절염에서 흔히 나타나요.",urgency:"high",tip:"전문의 진료를 받으세요."},stiff:{title:"방아쇠 수지 / 뒤퓌트랑 구축",conditions:["방아쇠 수지","뒤퓌트랑 구축","류마티스 관절염"],description:"약지가 점점 굽어서 펴지지 않는 증상은 뒤퓌트랑 구축일 수 있어요.",urgency:"medium",tip:"정형외과에서 진단을 받아보세요."},color:{title:"레이노 증후군",conditions:["레이노 증후군"],description:"혈관 수축으로 인한 색 변화예요.",urgency:"medium",tip:"추위를 피하세요."},ache:{title:"건초염",conditions:["건초염"],description:"반복 사용으로 인한 염증이에요.",urgency:"low",tip:"휴식이 필요해요."}},
    pinky:{numbness:{title:"척골신경 포착 (새끼손가락)",conditions:["팔꿈치 터널증후군","척골관 증후군","경추 신경근병증"],description:"새끼·약지 저림은 팔꿈치 안쪽 척골신경이 눌릴 때 나타나는 특징적인 증상이에요.",urgency:"medium",tip:"팔꿈치를 구부린 채 오래 있는 자세를 피하세요."},sharp:{title:"척골신경통 / 건초염",conditions:["척골신경통","건초염","류마티스 관절염"],description:"새끼손가락의 전기 통증은 척골신경 자극이 원인인 경우가 많아요.",urgency:"medium",tip:"팔꿈치 패드 착용이 도움이 돼요."},swelling:{title:"통풍 / 류마티스 관절염",conditions:["통풍","류마티스 관절염"],description:"새끼손가락 붓기와 열감은 통풍이나 류마티스 관절염 신호예요.",urgency:"high",tip:"내과·류마티스 진료를 받으세요."},stiff:{title:"방아쇠 수지",conditions:["방아쇠 수지","관절염"],description:"새끼손가락 굳음은 건초 문제예요.",urgency:"low",tip:"정형외과 진료를 받으세요."},color:{title:"레이노 증후군",conditions:["레이노 증후군","말초동맥질환"],description:"색 변화는 혈관 수축이 원인이에요.",urgency:"medium",tip:"추위를 피하고 장갑을 착용하세요."},ache:{title:"척골신경 관련 통증",conditions:["척골신경 포착","건초염"],description:"새끼손가락 욱신거림은 척골신경 자극이나 건초 염증이에요.",urgency:"low",tip:"휴식과 찜질이 도움이 돼요."}},
  },
  toe:{
    bigtoe:{numbness:{title:"말초신경병증 / 당뇨 합병증",conditions:["당뇨병성 말초신경병증","지간신경종","혈액순환 장애"],description:"엄지발가락 저림은 당뇨 합병증이나 신경 압박이 원인인 경우가 많아요.",urgency:"high",tip:"당뇨가 있다면 발 관리를 특히 꼼꼼히 해야 해요."},sharp:{title:"통풍 (대표 증상!)",conditions:["통풍","무지외반증","지간신경종"],description:"엄지발가락 관절의 갑작스러운 극심한 통증은 통풍의 가장 전형적인 증상이에요.",urgency:"high",tip:"퓨린이 많은 음식(내장·맥주)을 피하고 내과 진료를 받으세요."},swelling:{title:"통풍 / 무지외반증",conditions:["통풍","무지외반증","류마티스 관절염"],description:"엄지발가락이 붓고 빨개지면 통풍의 전형적인 발작 증상이에요.",urgency:"high",tip:"통증이 심하면 즉시 내과 진료를 받으세요."},burning:{title:"말초신경병증 / 지간신경종",conditions:["말초신경병증","지간신경종"],description:"타는 듯한 발가락 통증은 신경 손상이나 압박과 관련이 많아요.",urgency:"medium",tip:"편안한 신발을 착용하고 내과 진료를 받으세요."},ache:{title:"무지외반증 / 관절염",conditions:["무지외반증","퇴행성 관절염","통풍"],description:"엄지발가락의 만성적인 욱신거림은 무지외반증이나 관절 마모가 원인이에요.",urgency:"medium",tip:"넓은 신발을 착용하고 정형외과 진료를 받아보세요."},nail:{title:"내향성 발톱 / 발톱 무좀",conditions:["내향성 발톱","발톱 진균증","발톱 주변 염증"],description:"발톱이 살을 파고드는 내향성 발톱이나 발톱 무좀이 원인인 경우가 많아요.",urgency:"medium",tip:"발톱을 너무 짧게 자르지 말고, 피부과를 방문하세요."}},
    "2nd":{numbness:{title:"모르톤 신경종",conditions:["모르톤 신경종","말초신경병증","당뇨 합병증"],description:"2번째 발가락 저림은 발볼이 좁은 신발로 인한 신경 압박이 흔한 원인이에요.",urgency:"medium",tip:"볼이 넓은 신발로 바꾸고 증상이 지속되면 정형외과를 방문하세요."},sharp:{title:"지간신경종 / 스트레스 골절",conditions:["모르톤 신경종","발 스트레스 골절","류마티스 관절염"],description:"2번째 발가락의 통증은 지간신경종이나 피로 골절이 원인일 수 있어요.",urgency:"medium",tip:"쿠션이 좋은 신발을 신고 충격을 줄이세요."},swelling:{title:"류마티스 관절염 / 통풍",conditions:["류마티스 관절염","통풍"],description:"2번째 발가락 붓기는 류마티스 관절염이나 통풍 신호예요.",urgency:"high",tip:"관절이 여러 군데 붓고 아프면 류마티스 내과를 방문하세요."},burning:{title:"지간신경종",conditions:["모르톤 신경종","말초신경병증"],description:"발가락 사이가 타는 듯하면 지간신경종일 가능성이 있어요.",urgency:"medium",tip:"볼 넓은 신발과 깔창 교체가 도움이 돼요."},ache:{title:"관절통 / 지간신경종",conditions:["발가락 관절통","지간신경종"],description:"2번째 발가락 만성 통증은 과사용이나 신경 압박이에요.",urgency:"low",tip:"편한 신발과 휴식이 도움이 돼요."},nail:{title:"내향성 발톱 / 발톱 무좀",conditions:["내향성 발톱","발톱 진균증"],description:"발톱 주변 통증은 내향성 발톱이나 무좀이 원인이에요.",urgency:"medium",tip:"피부과 진료를 받으세요."}},
    "3rd":{numbness:{title:"지간신경종",conditions:["지간신경종","말초신경병증"],description:"신발에 의한 신경 압박이 흔한 원인이에요.",urgency:"low",tip:"넓은 신발로 교체해보세요."},sharp:{title:"지간신경종 / 스트레스 골절",conditions:["지간신경종","스트레스 골절"],description:"신경 압박이나 피로 골절일 수 있어요.",urgency:"medium",tip:"충격을 줄이는 신발을 신으세요."},swelling:{title:"류마티스 관절염 / 통풍",conditions:["류마티스 관절염","통풍"],description:"붓기는 염증 반응의 신호예요.",urgency:"medium",tip:"붓기가 지속되면 진료를 받으세요."},burning:{title:"지간신경종",conditions:["지간신경종"],description:"발가락 사이 타는 느낌은 신경 압박이에요.",urgency:"low",tip:"볼 넓은 신발이 도움이 돼요."},ache:{title:"관절통",conditions:["발가락 관절통"],description:"과사용이나 마찰로 인한 통증이에요.",urgency:"low",tip:"편한 신발과 휴식이 필요해요."},nail:{title:"발톱 진균증",conditions:["발톱 진균증","내향성 발톱"],description:"발톱 주변 통증이에요.",urgency:"low",tip:"피부과 진료를 받으세요."}},
    "4th":{numbness:{title:"지간신경종",conditions:["지간신경종","말초신경병증"],description:"신발 압박이나 신경 문제예요.",urgency:"low",tip:"편한 신발로 바꿔보세요."},sharp:{title:"지간신경종",conditions:["지간신경종"],description:"신경 압박이나 마찰이 원인이에요.",urgency:"low",tip:"신발을 바꿔보세요."},swelling:{title:"관절염 / 통풍",conditions:["류마티스 관절염","통풍"],description:"붓기는 염증의 신호예요.",urgency:"medium",tip:"지속되면 진료를 받으세요."},burning:{title:"지간신경종",conditions:["지간신경종"],description:"발가락 사이 타는 느낌이에요.",urgency:"low",tip:"볼 넓은 신발이 도움이 돼요."},ache:{title:"관절통",conditions:["관절통"],description:"마찰이나 과사용이 원인이에요.",urgency:"low",tip:"편한 신발과 휴식이 필요해요."},nail:{title:"발톱 진균증",conditions:["발톱 진균증"],description:"발톱 문제예요.",urgency:"low",tip:"피부과 진료를 받으세요."}},
    "5th":{numbness:{title:"비골신경 압박",conditions:["비골신경 압박","말초신경병증"],description:"꽉 끼는 신발 압박이나 신경 문제예요.",urgency:"low",tip:"꽉 끼는 신발을 피하세요."},sharp:{title:"소지 외반 / 통풍",conditions:["소지 외반","통풍","신발 마찰"],description:"신발 마찰이나 소지 외반이 원인이에요.",urgency:"low",tip:"발볼이 넓은 신발을 신으세요."},swelling:{title:"소지 외반 / 통풍",conditions:["소지 외반","통풍"],description:"통풍이나 소지 외반이에요.",urgency:"medium",tip:"붓기가 지속되면 진료를 받으세요."},burning:{title:"신경 압박 / 마찰",conditions:["신경 압박","마찰 물집"],description:"신경 압박이나 마찰이 원인이에요.",urgency:"low",tip:"신발을 바꿔보세요."},ache:{title:"소지 외반 / 관절통",conditions:["소지 외반","관절통"],description:"신발 압박이 흔한 원인이에요.",urgency:"low",tip:"볼 넓은 신발이 도움이 돼요."},nail:{title:"내향성 발톱 / 발톱 무좀",conditions:["내향성 발톱","발톱 진균증"],description:"발톱 주변 통증이에요.",urgency:"low",tip:"피부과 진료를 받으세요."}},
  },
};

const SYMPTOMS={
  head:[{id:"throbbing",label:"욱신욱신 쑤심"},{id:"sharp",label:"전기처럼 따끔"},{id:"pressure",label:"누르는 듯한 압박"},{id:"dizzy",label:"어지러움"},{id:"stiff",label:"뻣뻣함"}],
  neck:[{id:"electric",label:"전기처럼 따끔"},{id:"ache",label:"쑤심·욱신거림"},{id:"stiff",label:"뻣뻣함"},{id:"burning",label:"타는 듯한 느낌"},{id:"radiating",label:"팔로 퍼지는 통증"}],
  leftShoulder:[{id:"ache",label:"쑤심·욱신거림"},{id:"sharp",label:"찌르는 통증"},{id:"stiff",label:"뻣뻣함·굳음"},{id:"weakness",label:"힘이 빠짐"}],
  rightShoulder:[{id:"ache",label:"쑤심·욱신거림"},{id:"sharp",label:"찌르는 통증"},{id:"stiff",label:"뻣뻣함·굳음"},{id:"weakness",label:"힘이 빠짐"}],
  chest:[{id:"pressure",label:"누르는 듯한 압박"},{id:"sharp",label:"찌르는 통증"},{id:"burning",label:"타는 느낌·화끈거림"},{id:"tight",label:"조이는 느낌"},{id:"palpitation",label:"두근거림"}],
  abdomen:[{id:"cramping",label:"쥐어짜는 통증"},{id:"bloating",label:"더부룩함·팽만"},{id:"burning",label:"타는 느낌"},{id:"sharp",label:"콕콕 찌르는 통증"},{id:"nausea",label:"메스꺼움"}],
  lowerBack:[{id:"ache",label:"쑤심·욱신거림"},{id:"sharp",label:"전기처럼 따끔"},{id:"stiff",label:"뻣뻣함·굳음"},{id:"radiating",label:"다리로 퍼지는 통증"}],
  leftArm:[{id:"numbness",label:"저림·무감각"},{id:"ache",label:"쑤심"},{id:"sharp",label:"전기처럼 따끔"},{id:"weakness",label:"힘이 빠짐"}],
  rightArm:[{id:"numbness",label:"저림·무감각"},{id:"ache",label:"쑤심"},{id:"sharp",label:"전기처럼 따끔"},{id:"weakness",label:"힘이 빠짐"}],
  leftThigh:[{id:"ache",label:"쑤심·욱신거림"},{id:"numbness",label:"저림·무감각"},{id:"cramp",label:"쥐 남·경련"},{id:"weakness",label:"힘이 빠짐"}],
  rightThigh:[{id:"ache",label:"쑤심·욱신거림"},{id:"numbness",label:"저림·무감각"},{id:"cramp",label:"쥐 남·경련"},{id:"weakness",label:"힘이 빠짐"}],
  leftKnee:[{id:"sharp",label:"찌르는 통증"},{id:"ache",label:"쑤심·욱신거림"},{id:"swelling",label:"붓기·열감"},{id:"clicking",label:"소리 남·걸리는 느낌"}],
  rightKnee:[{id:"sharp",label:"찌르는 통증"},{id:"ache",label:"쑤심·욱신거림"},{id:"swelling",label:"붓기·열감"},{id:"clicking",label:"소리 남·걸리는 느낌"}],
  leftLeg:[{id:"cramp",label:"쥐 남·경련"},{id:"numbness",label:"저림·무감각"},{id:"ache",label:"쑤심·뻐근함"},{id:"swelling",label:"붓기"}],
  rightLeg:[{id:"cramp",label:"쥐 남·경련"},{id:"numbness",label:"저림·무감각"},{id:"ache",label:"쑤심·뻐근함"},{id:"swelling",label:"붓기"}],
};
const C=(title,conditions,description,urgency,tip)=>({title,conditions,description,urgency,tip});
const CONDITIONS={
  head:{throbbing:C("편두통 / 긴장성 두통",["편두통","긴장성 두통","군발성 두통"],"욱신거리는 두통은 편두통이나 긴장성 두통의 대표적인 증상이에요.","medium","어두운 곳에서 휴식을 취하고 수분을 충분히 섭취해보세요."),sharp:C("신경통 / 삼차신경통",["삼차신경통","후두신경통","편두통"],"전기처럼 찌르는 두통은 신경통 계열일 수 있어요.","high","갑작스럽고 극심한 두통('벼락 두통')이면 즉시 응급실 방문을 권장해요."),pressure:C("긴장성 두통 / 부비동염",["긴장성 두통","부비동염","고혈압"],"머리를 누르는 듯한 압박감은 긴장성 두통이나 부비동염에서 흔해요.","low","목과 어깨 스트레칭이 도움이 될 수 있어요."),dizzy:C("이석증 / 기립성 저혈압",["이석증","기립성 저혈압","메니에르병"],"어지러움은 귀 안의 이석이 움직이는 이석증이나 혈압 변화와 관련된 경우가 많아요.","medium","갑자기 일어나지 말고 천천히 자세를 바꾸세요."),stiff:C("경추성 두통 / 뒷목 근육 긴장",["경추성 두통","후두신경통","경추 디스크"],"뒷목 뻣뻣함과 함께 오는 두통은 경추 문제에서 비롯된 경우가 많아요.","low","장시간 같은 자세를 피하고 목 스트레칭을 규칙적으로 해주세요.")},
  neck:{electric:C("목 디스크 (경추 추간판 탈출증)",["경추 추간판 탈출증","경추 신경근병증"],"목 뒤쪽의 전기 느낌은 경추 디스크가 신경을 압박할 때 나타나는 전형적인 증상이에요.","high","고개를 앞으로 숙이는 자세를 피하고 신경과·정형외과 진료를 권장해요."),ache:C("근막통증증후군 / 목 근육통",["근막통증증후군","경추 근육 염좌","거북목 증후군"],"목이 쑤시는 증상은 과도한 스마트폰·컴퓨터 사용으로 인한 근육 피로가 흔한 원인이에요.","low","온찜질, 스트레칭, 바른 자세 교정이 효과적이에요."),stiff:C("경추증 / 거북목 증후군",["경추증","거북목 증후군"],"목이 뻣뻣하게 굳는 증상은 잘못된 자세가 누적된 경우 나타나요.","low","모니터 높이를 눈높이에 맞추고 1시간마다 목을 풀어주세요."),burning:C("경추 신경통 / 후두신경통",["경추 신경근염","후두신경통","대상포진"],"타는 듯한 느낌은 신경이 자극받을 때 나타나요. 피부에 발진이 생기면 대상포진 초기 증상일 수 있어요.","high","피부 발진이 동반되면 즉시 병원을 방문하세요."),radiating:C("경추 신경근병증 (목 디스크)",["경추 추간판 탈출증","경추 협착증"],"목에서 팔·손가락으로 퍼지는 통증은 경추 신경이 눌렸을 때 나타나는 신호예요.","high","팔 힘이 빠지거나 손 감각이 떨어지면 빠른 진료를 받으세요.")},
  chest:{pressure:C("협심증 / 심근경색 주의",["협심증","심근경색","대동맥 박리"],"가슴을 누르는 압박감은 심장 질환의 대표적인 경고 신호예요.","emergency","⚠️ 즉시 119에 연락하거나 응급실을 방문하세요."),sharp:C("늑막염 / 늑간신경통",["늑막염","늑간신경통","갈비뼈 근육 염좌"],"숨을 쉬거나 움직일 때 찌르는 통증이 심해지면 늑막염이나 늑간신경통일 수 있어요.","medium","심호흡 시 통증이 심해지면 내과 진료를 받으세요."),burning:C("역류성 식도염 / 위식도 역류",["역류성 식도염","위식도 역류질환","위염"],"가슴이 타는 듯한 느낌(속쓰림)은 위산이 식도로 역류할 때 나타나는 전형적인 증상이에요.","low","식후 바로 눕지 않고 기름진 음식·카페인을 줄여보세요."),tight:C("기관지 천식 / 협심증",["기관지 천식","협심증","과호흡 증후군"],"가슴이 조이는 느낌은 심장이나 폐 관련 질환의 증상일 수 있어요.","high","숨이 차거나 입술이 파래지면 즉시 응급실을 방문하세요."),palpitation:C("부정맥 / 심계항진",["부정맥","빈맥","불안장애"],"두근거림은 카페인, 스트레스, 부정맥 등 다양한 원인이 있어요.","medium","카페인을 줄이고 반복된다면 심전도 검사를 받아보세요.")},
  abdomen:{cramping:C("과민성 장증후군 / 장염",["과민성 장증후군","급성 장염","월경통"],"쥐어짜는 복통은 장 경련이 일어날 때 흔해요.","low","규칙적인 식사와 충분한 수분 섭취가 도움이 돼요."),bloating:C("위장 기능 이상 / 소화 불량",["기능성 소화불량","과민성 장증후군","위염"],"더부룩함과 팽만감은 소화 기능 저하나 장내 가스 증가로 인해 나타나요.","low","천천히 씹어 먹고 탄산음료를 줄여보세요."),burning:C("위염 / 역류성 식도염",["위염","위궤양","역류성 식도염"],"복부 상단의 타는 느낌은 위산 과다분비나 위점막 염증과 관련이 많아요.","medium","공복을 오래 유지하지 않고 맵고 신 음식을 피해보세요."),sharp:C("충수염(맹장) / 담석 주의",["충수염","담석증","장폐색"],"오른쪽 아랫배의 콕콕 찌르는 통증은 충수염의 주요 증상이에요.","high","오른쪽 아랫배 통증+발열이면 빠른 응급실 방문을 권장해요."),nausea:C("위장염 / 식중독",["급성 위장염","식중독"],"메스꺼움은 위장관 감염이나 식중독에서 흔하게 나타나요.","medium","소량씩 물을 자주 마시고 증상이 48시간 이상 지속되면 진료를 받으세요.")},
  lowerBack:{ache:C("요통 / 허리 근육통",["요추 염좌","근막통증증후군","요추 퇴행성 변화"],"허리 쑤심은 가장 흔한 근골격계 증상 중 하나예요.","low","찜질과 스트레칭, 코어 근력 운동이 도움이 돼요."),sharp:C("요추 디스크 (추간판 탈출증)",["요추 추간판 탈출증","척추관 협착증","좌골신경통"],"허리의 전기 통증은 허리 디스크가 신경을 압박하는 신호일 수 있어요.","high","다리가 저리거나 힘이 빠지면 신경외과 진료를 받으세요."),stiff:C("강직성 척추염 / 요추 퇴행증",["강직성 척추염","요추 퇴행성 변화"],"아침에 허리가 뻣뻣하고 30분 이상 지속되면 강직성 척추염을 의심해볼 수 있어요.","medium","아침 뻣뻣함이 반복되면 류마티스 내과 진료를 고려해보세요."),radiating:C("좌골신경통 / 요추 디스크",["좌골신경통","이상근 증후군","요추 추간판 탈출증"],"허리에서 엉덩이·허벅지·발까지 이어지는 통증은 좌골신경이 압박될 때 나타나요.","high","다리를 들어 올릴 때 통증이 심해지면 신경외과 진료를 받으세요.")},
  leftArm:{numbness:C("신경 압박 / 손목터널증후군",["손목터널증후군","팔꿈치 신경 포착","경추 신경근병증"],"왼팔 저림은 심장 문제와도 관련될 수 있어 주의가 필요해요.","medium","왼팔 저림+가슴 불편감이 함께 오면 즉시 응급실을 방문하세요."),ache:C("근육통 / 오십견",["근육통","테니스 엘보","오십견"],"팔이 쑤시는 증상은 과도한 사용이나 관절 문제에서 비롯돼요.","low","반복적인 동작을 줄이고 충분한 휴식을 취하세요."),sharp:C("신경통 / 대상포진",["팔 신경통","대상포진","경추 신경근병증"],"팔의 전기 통증은 신경 이상의 신호예요.","high","발진이 동반되면 72시간 이내 치료가 필요해요."),weakness:C("신경 손상 / 뇌졸중 주의",["신경 손상","뇌졸중","다발성 경화증"],"갑작스러운 팔 힘 빠짐은 뇌졸중 초기 증상일 수 있어요.","emergency","⚠️ 즉시 119 신고가 필요해요.")},
  rightArm:{numbness:C("신경 압박 / 손목터널증후군",["손목터널증후군","팔꿈치 신경 포착"],"팔의 저림은 신경이 눌릴 때 나타나요.","medium","손목 보호대 착용이 도움이 돼요."),ache:C("근육통 / 관절 문제",["근육통","테니스 엘보","오십견"],"팔이 쑤시는 증상은 과도한 사용이나 관절 문제에서 비롯돼요.","low","충분한 휴식과 온찜질이 도움이 돼요."),sharp:C("신경통 / 대상포진",["팔 신경통","대상포진"],"전기 통증은 신경 이상의 신호예요.","high","발진이 동반되면 72시간 이내 치료가 필요해요."),weakness:C("신경 손상 / 뇌졸중 주의",["신경 손상","뇌졸중"],"갑작스러운 힘 빠짐은 즉시 확인이 필요해요.","emergency","⚠️ 즉시 119 신고하세요.")},
  leftThigh:{ache:C("근육통 / 좌골신경통",["허벅지 근육통","좌골신경통"],"허벅지 쑤심은 근육 과사용이나 신경 압박이 원인이에요.","low","스트레칭과 휴식이 필요해요."),numbness:C("좌골신경통 / 대퇴외측피신경 포착",["좌골신경통","대퇴외측피신경 포착증","허리 디스크"],"허벅지 저림은 요추 신경이 눌리거나 신경 포착으로 나타나요.","medium","다리를 꼬는 자세를 피하세요."),cramp:C("근육 경련 / 전해질 불균형",["근육 경련","전해질 불균형","하지정맥류"],"허벅지 쥐는 수분·전해질 부족으로 나타나요.","low","마그네슘과 수분 섭취를 늘려보세요."),weakness:C("신경 문제 주의",["신경 손상","뇌졸중"],"갑작스러운 힘 빠짐은 신경계 이상의 신호예요.","high","즉시 진료를 받으세요.")},
  rightThigh:{ache:C("근육통 / 좌골신경통",["허벅지 근육통","좌골신경통"],"근육 과사용이나 신경 압박이 원인이에요.","low","스트레칭과 휴식이 필요해요."),numbness:C("좌골신경통 / 신경 포착",["좌골신경통","대퇴외측피신경 포착증"],"신경 압박으로 나타나요.","medium","다리를 꼬는 자세를 피하세요."),cramp:C("근육 경련",["근육 경련","전해질 불균형"],"수분·전해질 부족이 원인이에요.","low","마그네슘과 수분을 늘려보세요."),weakness:C("신경 문제 주의",["신경 손상","뇌졸중"],"갑작스러운 힘 빠짐은 신경계 이상의 신호예요.","high","즉시 진료를 받으세요.")},
  leftKnee:{sharp:C("반월판 손상 / 인대 파열",["반월판 연골 손상","인대 파열","무릎 관절염"],"찌르는 무릎 통증은 내부 구조물 손상을 의심해야 해요.","high","무릎을 구부리기 힘들면 정형외과를 방문하세요."),ache:C("무릎 관절염 / 연골연화증",["퇴행성 무릎 관절염","슬개골 연골연화증"],"무릎의 쑤심은 연골 마모나 관절 염증이 원인이에요.","medium","체중 관리와 저충격 운동이 도움이 돼요."),swelling:C("관절염 / 통풍 / 무릎 물참",["무릎 관절염","통풍","관절삼출액"],"붓고 열감이 나는 무릎은 염증 반응이 활발하다는 신호예요.","high","붓기가 빠지지 않으면 관절 검사가 필요해요."),clicking:C("반월판 파열 / 슬개건 문제",["반월판 파열","슬개건염"],"소리가 나거나 걸리는 느낌은 내부 구조물 이상이에요.","medium","통증이 동반되면 정형외과 진료가 필요해요.")},
  rightKnee:{sharp:C("반월판 손상",["반월판 연골 손상","인대 파열"],"찌르는 무릎 통증은 내부 구조물 손상을 의심해야 해요.","high","정형외과를 방문하세요."),ache:C("무릎 관절염",["퇴행성 무릎 관절염","연골연화증"],"연골 마모나 관절 염증이 원인이에요.","medium","체중 관리가 도움이 돼요."),swelling:C("관절염 / 통풍",["무릎 관절염","통풍"],"붓기는 염증 반응의 신호예요.","high","붓기가 지속되면 진료를 받으세요."),clicking:C("반월판 문제",["반월판 파열","슬개건염"],"걸리는 느낌은 내부 이상 신호예요.","medium","통증 동반 시 정형외과 진료가 필요해요.")},
  leftLeg:{cramp:C("근육 경련 / 하지정맥류",["근육 경련","하지정맥류"],"수분·전해질 부족이나 혈액순환 문제로 나타나요.","low","발목을 위로 당기는 스트레칭이 도움이 돼요."),numbness:C("좌골신경통 / 말초신경병증",["좌골신경통","하지정맥류","말초신경병증"],"신경 압박이나 혈액순환 이상으로 나타나요.","medium","다리를 높이 올려두는 자세가 도움이 돼요."),ache:C("근육통 / 심부정맥혈전증 주의",["근육통","심부정맥혈전증"],"갑작스러운 한쪽 붓기와 함께라면 혈전을 의심해야 해요.","medium","한쪽 종아리만 붓고 아프면 응급실을 방문하세요."),swelling:C("심부정맥혈전증 / 림프부종",["심부정맥혈전증","림프부종","하지정맥류"],"한쪽 다리만 갑자기 붓는 증상은 혈전 가능성이 있어요.","high","⚠️ 갑작스러운 한쪽 다리 붓기는 즉시 진료를 받으세요.")},
  rightLeg:{cramp:C("근육 경련",["근육 경련","하지정맥류"],"수분·전해질 부족으로 나타나요.","low","스트레칭이 도움이 돼요."),numbness:C("신경 압박 / 혈액순환 이상",["좌골신경통","말초신경병증"],"신경 압박이나 혈액순환 이상으로 나타나요.","medium","다리를 높이 올리는 자세가 도움이 돼요."),ache:C("근육통 / 혈전 주의",["근육통","심부정맥혈전증"],"한쪽만 갑자기 붓고 아프면 혈전을 의심해야 해요.","medium","즉시 진료를 받으세요."),swelling:C("심부정맥혈전증 주의",["심부정맥혈전증","림프부종"],"한쪽만 갑자기 붓는 것은 혈전 가능성이 있어요.","high","⚠️ 즉시 진료를 받으세요.")},
  leftShoulder:{ache:C("오십견 / 회전근개 손상",["오십견","회전근개 파열","어깨 충돌증후군"],"어깨의 쑤심과 운동 제한은 오십견이나 회전근개 손상의 전형적인 증상이에요.","medium","팔을 들어 올리기 힘들면 정형외과 진료를 받으세요."),sharp:C("어깨 인대·회전근개 문제",["회전근개 파열","어깨 관절 탈구"],"찌르는 어깨 통증은 힘줄이나 인대 손상의 신호예요.","high","팔을 올릴 때 심해지면 진료가 필요해요."),stiff:C("오십견",["오십견","경추 연관통"],"어깨 굳음은 오십견의 대표 증상이에요.","medium","물리치료가 도움이 돼요."),weakness:C("회전근개 파열 / 신경 손상",["회전근개 파열","신경 손상"],"갑작스러운 힘 빠짐은 힘줄 파열이나 신경 문제예요.","high","정형외과 진료를 받으세요.")},
  rightShoulder:{ache:C("오십견 / 회전근개 손상",["오십견","회전근개 파열"],"어깨 쑤심과 운동 제한은 오십견이나 회전근개 문제예요.","medium","정형외과 진료를 받으세요."),sharp:C("어깨 힘줄·인대 문제",["회전근개 파열","어깨 관절 탈구"],"찌르는 어깨 통증은 힘줄·인대 손상의 신호예요.","high","진료가 필요해요."),stiff:C("오십견",["오십견","경추 연관통"],"어깨 굳음은 오십견의 대표 증상이에요.","medium","스트레칭과 물리치료가 효과적이에요."),weakness:C("회전근개 파열 주의",["회전근개 파열","신경 손상"],"갑작스러운 힘 빠짐은 힘줄 파열이나 신경 문제예요.","high","정형외과 진료를 받으세요.")},
};
const URGENCY_CONFIG={
  emergency:{color:"#ef4444",bg:"#fef2f2",border:"#fecaca",label:"🚨 응급",text:"즉시 응급실 방문 필요"},
  high:{color:"#f97316",bg:"#fff7ed",border:"#fed7aa",label:"⚠️ 주의",text:"빠른 병원 방문 권장"},
  medium:{color:"#eab308",bg:"#fefce8",border:"#fde68a",label:"🔔 관찰",text:"증상 지속 시 진료 권장"},
  low:{color:"#22c55e",bg:"#f0fdf4",border:"#bbf7d0",label:"✅ 경증",text:"생활 관리로 개선 가능"},
};

// ── Hand / Foot Diagrams ──────────────────────────────────────────
function HandDiagram({selected,onSelect,side}){
  const fingers=side==="left"
    ?[{id:"pinky",x:12},{id:"ring",x:32},{id:"middle",x:52},{id:"index",x:72},{id:"thumb",x:88,special:true}]
    :[{id:"thumb",x:12,special:true},{id:"index",x:28},{id:"middle",x:48},{id:"ring",x:68},{id:"pinky",x:88}];
  const lbl={thumb:"엄지",index:"검지",middle:"중지",ring:"약지",pinky:"소지"};
  return(<svg viewBox="0 0 110 80" width="180" height="120" style={{display:"block",margin:"0 auto"}}>
    <rect x="20" y="42" width="70" height="30" rx="8" fill="#1e293b" stroke="#334155" strokeWidth="1.5"/>
    {fingers.map(f=>{const s=selected===f.id,h=f.special?28:32,y=f.special?20:14;return(<g key={f.id} onClick={()=>onSelect(f.id)} style={{cursor:"pointer"}}>
      <rect x={f.x} y={y} width="16" height={h} rx="7" fill={s?"rgba(56,189,248,0.5)":"rgba(56,189,248,0.1)"} stroke={s?"#38bdf8":"rgba(56,189,248,0.35)"} strokeWidth={s?2:1}/>
      <text x={f.x+8} y={y-3} textAnchor="middle" fill={s?"#38bdf8":"#64748b"} fontSize="6" fontWeight={s?"700":"400"}>{lbl[f.id]}</text>
    </g>);})}
  </svg>);
}
function FootDiagram({selected,onSelect,side}){
  const toes=side==="left"
    ?[{id:"bigtoe",x:8,w:20},{id:"2nd",x:30,w:14},{id:"3rd",x:46,w:13},{id:"4th",x:61,w:12},{id:"5th",x:75,w:11}]
    :[{id:"5th",x:8,w:11},{id:"4th",x:21,w:12},{id:"3rd",x:35,w:13},{id:"2nd",x:50,w:14},{id:"bigtoe",x:66,w:20}];
  const lbl={bigtoe:"엄지","2nd":"2번","3rd":"3번","4th":"4번","5th":"새끼"};
  return(<svg viewBox="0 0 100 80" width="180" height="120" style={{display:"block",margin:"0 auto"}}>
    <rect x="5" y="32" width="88" height="42" rx="14" fill="#1e293b" stroke="#334155" strokeWidth="1.5"/>
    {toes.map(t=>{const s=selected===t.id;return(<g key={t.id} onClick={()=>onSelect(t.id)} style={{cursor:"pointer"}}>
      <rect x={t.x} y={16} width={t.w} height={20} rx="6" fill={s?"rgba(56,189,248,0.5)":"rgba(56,189,248,0.1)"} stroke={s?"#38bdf8":"rgba(56,189,248,0.35)"} strokeWidth={s?2:1}/>
      <text x={t.x+t.w/2} y={12} textAnchor="middle" fill={s?"#38bdf8":"#64748b"} fontSize="5.5" fontWeight={s?"700":"400"}>{lbl[t.id]}</text>
    </g>);})}
  </svg>);
}

// ── Hospital Map Modal ────────────────────────────────────────────
function HospitalMapModal({result,onClose}){
  const [status,setStatus]=useState("requesting");
  const [userLoc,setUserLoc]=useState(null);
  const [hospitals,setHospitals]=useState([]);
  const [errorMsg,setErrorMsg]=useState("");
  const mapDivRef=useRef(null);
  const mapRef=useRef(null);

  const dist=(la1,lo1,la2,lo2)=>{
    const R=6371000,f1=la1*Math.PI/180,f2=la2*Math.PI/180,df=(la2-la1)*Math.PI/180,dl=(lo2-lo1)*Math.PI/180;
    const a=Math.sin(df/2)**2+Math.cos(f1)*Math.cos(f2)*Math.sin(dl/2)**2;
    return Math.round(R*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a)));
  };

  useEffect(()=>{
    let alive=true;
    (async()=>{
      try{
        const pos=await new Promise((res,rej)=>navigator.geolocation.getCurrentPosition(res,rej,{timeout:10000}));
        if(!alive)return;
        const{latitude:lat,longitude:lng}=pos.coords;
        setUserLoc({lat,lng});
        setStatus("loading");

        const radius=result?.urgency==="emergency"?5000:3000;
        const q=`[out:json][timeout:20];(node["amenity"="hospital"](around:${radius},${lat},${lng});node["amenity"="clinic"](around:${radius},${lat},${lng});way["amenity"="hospital"](around:${radius},${lat},${lng});way["amenity"="clinic"](around:${radius},${lat},${lng}););out body;>;out skt qt;`;
        const r=await fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(q)}`);
        if(!alive)return;
        const d=await r.json();
        const list=d.elements
          .filter(e=>e.type==="node"&&e.lat&&e.lon&&e.tags?.name)
          .map(e=>({id:e.id,name:e.tags.name,lat:e.lat,lng:e.lon,type:e.tags.amenity,phone:e.tags.phone||e.tags["contact:phone"],distance:dist(lat,lng,e.lat,e.lon)}))
          .sort((a,b)=>a.distance-b.distance).slice(0,15);
        if(!alive)return;
        setHospitals(list);
        setStatus("loaded");
      }catch(err){
        if(!alive)return;
        setErrorMsg(err.code===1?"위치 권한이 거부됐어요. 브라우저 설정에서 위치 접근을 허용해주세요.":"위치를 가져오지 못했어요. 잠시 후 다시 시도해주세요.");
        setStatus("error");
      }
    })();
    return()=>{alive=false;};
  },[]);

  useEffect(()=>{
    if(status!=="loaded"||!mapDivRef.current||!userLoc)return;
    let mapInst=null;
    (async()=>{
      try{
        if(!document.getElementById("lf-css")){
          const l=document.createElement("link");l.id="lf-css";l.rel="stylesheet";
          l.href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";
          document.head.appendChild(l);
        }
        if(!window.L){
          await new Promise((res,rej)=>{
            const s=document.createElement("script");
            s.src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";
            s.onload=res;s.onerror=rej;document.head.appendChild(s);
          });
        }
        const L=window.L;
        mapInst=L.map(mapDivRef.current,{zoomControl:true}).setView([userLoc.lat,userLoc.lng],15);
        mapRef.current=mapInst;
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:"© OpenStreetMap contributors",maxZoom:19}).addTo(mapInst);
        // 내 위치
        L.marker([userLoc.lat,userLoc.lng],{icon:L.divIcon({className:"",html:`<div style="width:18px;height:18px;background:#38bdf8;border-radius:50%;border:3px solid white;box-shadow:0 0 0 5px rgba(56,189,248,0.25),0 2px 8px rgba(0,0,0,0.5)"></div>`,iconSize:[18,18],iconAnchor:[9,9]})}).addTo(mapInst).bindPopup("<b>📍 현재 위치</b>");
        // 병원 마커
        hospitals.forEach((h,i)=>{
          const color=h.type==="hospital"?"#ef4444":"#f97316";
          L.marker([h.lat,h.lng],{icon:L.divIcon({className:"",html:`<div style="width:28px;height:28px;background:${color};border-radius:50%;border:2.5px solid white;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;color:white;box-shadow:0 2px 8px rgba(0,0,0,0.4);font-family:sans-serif">${i+1}</div>`,iconSize:[28,28],iconAnchor:[14,14]})})
            .addTo(mapInst)
            .bindPopup(`<div style="font-size:13px;font-weight:600">${h.name}</div><div style="font-size:12px;color:#666;margin-top:2px">${h.type==="hospital"?"🏥 병원":"🏪 의원"} · ${h.distance<1000?h.distance+"m":(h.distance/1000).toFixed(1)+"km"}</div>`);
        });
      }catch(e){console.error("Map init:",e);}
    })();
    return()=>{if(mapInst){mapInst.remove();mapRef.current=null;}};
  },[status,userLoc,hospitals]);

  const isEmergency=result?.urgency==="emergency";
  const searchKw=isEmergency?"응급실":"병원";

  return(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.75)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:"12px"}} onClick={onClose}>
      <div style={{background:"#0f172a",border:"1px solid rgba(56,189,248,0.25)",borderRadius:"20px",width:"100%",maxWidth:"580px",maxHeight:"92vh",overflow:"hidden",display:"flex",flexDirection:"column"}} onClick={e=>e.stopPropagation()}>

        {/* 헤더 */}
        <div style={{padding:"16px 20px",borderBottom:"1px solid rgba(255,255,255,0.06)",display:"flex",justifyContent:"space-between",alignItems:"center",flexShrink:0}}>
          <div>
            <div style={{fontSize:"10px",color:"#38bdf8",letterSpacing:"3px",fontWeight:600,marginBottom:"3px"}}>현위치 기반</div>
            <h2 style={{color:"#f1f5f9",fontSize:"17px",fontWeight:800,margin:0}}>{isEmergency?"🚨 응급 병원 찾기":"🏥 근처 병원 찾기"}</h2>
          </div>
          <button onClick={onClose} style={{background:"rgba(255,255,255,0.08)",border:"none",borderRadius:"50%",width:"34px",height:"34px",color:"#94a3b8",cursor:"pointer",fontSize:"16px",display:"flex",alignItems:"center",justifyContent:"center"}}>✕</button>
        </div>

        {/* 지도 영역 */}
        <div style={{height:"260px",background:"#1e293b",position:"relative",flexShrink:0,overflow:"hidden"}}>
          <div ref={mapDivRef} style={{width:"100%",height:"100%"}}/>
          {status!=="loaded"&&(
            <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:"12px",background:"#1e293b",padding:"20px",textAlign:"center"}}>
              {status==="error"?(
                <>
                  <div style={{fontSize:"40px"}}>😕</div>
                  <p style={{color:"#f97316",fontSize:"13px",margin:0,lineHeight:1.6}}>{errorMsg}</p>
                  <button onClick={()=>window.open(`https://map.kakao.com/?q=${searchKw}`,"_blank")} style={{marginTop:"8px",background:"#FFE812",border:"none",borderRadius:"10px",padding:"10px 20px",fontSize:"13px",fontWeight:700,color:"#3A1D1D",cursor:"pointer"}}>카카오맵에서 검색</button>
                </>
              ):(
                <>
                  <div style={{fontSize:"40px",animation:"pulse 1s ease-in-out infinite"}}>📍</div>
                  <p style={{color:"#64748b",fontSize:"13px",margin:0}}>{status==="requesting"?"위치 권한을 확인하는 중...":"주변 의료기관을 검색하는 중..."}</p>
                  {status==="loading"&&<p style={{color:"#334155",fontSize:"11px",margin:0}}>OpenStreetMap 데이터를 불러오는 중이에요</p>}
                </>
              )}
            </div>
          )}
        </div>

        {/* 병원 목록 */}
        <div style={{flex:1,overflowY:"auto",padding:"14px 16px"}}>
          {status==="loaded"&&(
            <>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"12px"}}>
                <div>
                  <span style={{fontSize:"12px",color:"#64748b"}}>반경 {isEmergency?"5km":"3km"} 내 {hospitals.length}곳</span>
                  <span style={{fontSize:"11px",color:"#334155",marginLeft:"6px"}}>· OSM 기준</span>
                </div>
                <button onClick={()=>window.open(`https://map.kakao.com/?q=${searchKw}`,"_blank")} style={{background:"#FFE812",border:"none",borderRadius:"8px",padding:"5px 12px",fontSize:"11px",fontWeight:700,color:"#3A1D1D",cursor:"pointer"}}>카카오맵 →</button>
              </div>

              {hospitals.length===0?(
                <div style={{textAlign:"center",padding:"32px 0"}}>
                  <div style={{fontSize:"36px",marginBottom:"12px"}}>🔍</div>
                  <p style={{color:"#64748b",fontSize:"13px",margin:"0 0 16px",lineHeight:1.6}}>OSM 데이터에 등록된 병원이 없어요.<br/>카카오맵에서 검색해보세요.</p>
                  <button onClick={()=>window.open(`https://map.kakao.com/?q=${searchKw}`,"_blank")} style={{background:"#FFE812",border:"none",borderRadius:"10px",padding:"10px 22px",fontSize:"13px",fontWeight:700,color:"#3A1D1D",cursor:"pointer"}}>카카오맵에서 {searchKw} 찾기</button>
                </div>
              ):(
                <div style={{display:"flex",flexDirection:"column",gap:"8px"}}>
                  {hospitals.map((h,i)=>(
                    <div key={h.id} style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:"12px",padding:"10px 14px",display:"flex",alignItems:"center",gap:"10px"}}>
                      <div style={{width:"28px",height:"28px",background:h.type==="hospital"?"#ef4444":"#f97316",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"11px",color:"white",fontWeight:700,flexShrink:0}}>{i+1}</div>
                      <div style={{flex:1,minWidth:0}}>
                        <div style={{color:"#f1f5f9",fontSize:"13px",fontWeight:600,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{h.name}</div>
                        <div style={{display:"flex",gap:"8px",marginTop:"2px",alignItems:"center"}}>
                          <span style={{color:"#64748b",fontSize:"11px"}}>{h.type==="hospital"?"🏥 병원":"🏪 의원"}</span>
                          <span style={{color:"#38bdf8",fontSize:"11px",fontWeight:700}}>{h.distance<1000?`${h.distance}m`:`${(h.distance/1000).toFixed(1)}km`}</span>
                          {h.phone&&<span style={{color:"#475569",fontSize:"11px"}}>📞 {h.phone}</span>}
                        </div>
                      </div>
                      <button onClick={()=>window.open(`https://map.kakao.com/link/to/${encodeURIComponent(h.name)},${h.lat},${h.lng}`,"_blank")} style={{background:"#FFE812",border:"none",borderRadius:"8px",padding:"7px 11px",fontSize:"11px",color:"#3A1D1D",fontWeight:700,cursor:"pointer",flexShrink:0,whiteSpace:"nowrap"}}>길찾기</button>
                    </div>
                  ))}
                </div>
              )}

              <div style={{marginTop:"16px",padding:"10px 14px",background:"rgba(255,255,255,0.02)",borderRadius:"10px"}}>
                <p style={{color:"#334155",fontSize:"11px",margin:0,lineHeight:1.6}}>💡 OpenStreetMap 기반으로 실제 병원 등록 현황과 다를 수 있어요. 카카오맵에서 추가 확인을 권장해요.</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Disease Modal ─────────────────────────────────────────────────
function DiseaseModal({name,onClose}){
  const [info,setInfo]=useState(null);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState(false);
  useEffect(()=>{
    let alive=true;
    (async()=>{
      try{
        const res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,messages:[{role:"user",content:`"${name}" 질환에 대해 한국어로 설명해주세요. 반드시 순수 JSON만 출력하고 마크다운이나 다른 텍스트는 절대 포함하지 마세요.\n형식:{"overview":"한 줄 요약(25자 이내)","description":"이 질환에 대한 2-3문장 쉬운 설명","symptoms":["주요 증상1","주요 증상2","주요 증상3","주요 증상4","주요 증상5"],"causes":["원인1","원인2","원인3"],"diagnosis":"진단 방법 1-2문장","treatment":"치료 방법 1-2문장","department":"권장 진료과","warning":"특별히 주의할 점 1문장"}`}]})});
        const data=await res.json();
        const text=data.content.find(b=>b.type==="text")?.text||"";
        if(alive){setInfo(JSON.parse(text.replace(/```json|```/g,"").trim()));setLoading(false);}
      }catch{if(alive){setError(true);setLoading(false);}}
    })();
    return()=>{alive=false;};
  },[name]);
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.7)",zIndex:1001,display:"flex",alignItems:"center",justifyContent:"center",padding:"16px"}} onClick={onClose}>
      <div style={{background:"#0f172a",border:"1px solid rgba(56,189,248,0.3)",borderRadius:"20px",padding:"28px",maxWidth:"500px",width:"100%",maxHeight:"85vh",overflowY:"auto",position:"relative"}} onClick={e=>e.stopPropagation()}>
        <button onClick={onClose} style={{position:"absolute",top:"16px",right:"16px",background:"rgba(255,255,255,0.1)",border:"none",borderRadius:"50%",width:"32px",height:"32px",color:"#94a3b8",cursor:"pointer",fontSize:"16px",display:"flex",alignItems:"center",justifyContent:"center"}}>✕</button>
        <div style={{fontSize:"11px",color:"#38bdf8",letterSpacing:"3px",fontWeight:600,marginBottom:"8px"}}>질환 상세 정보</div>
        <h2 style={{color:"#f1f5f9",fontSize:"22px",fontWeight:800,margin:"0 0 6px",paddingRight:"40px"}}>{name}</h2>
        {loading&&<div style={{textAlign:"center",padding:"40px 0"}}><div style={{fontSize:"28px",marginBottom:"12px"}}>🔍</div><p style={{color:"#64748b",fontSize:"14px"}}>AI가 분석 중이에요...</p></div>}
        {error&&<div style={{textAlign:"center",padding:"40px 0"}}><p style={{color:"#f97316",fontSize:"14px"}}>정보를 불러오지 못했어요.</p></div>}
        {info&&(<>
          <p style={{color:"#38bdf8",fontSize:"13px",fontWeight:600,margin:"0 0 16px",background:"rgba(56,189,248,0.08)",padding:"8px 12px",borderRadius:"8px",borderLeft:"3px solid #38bdf8"}}>{info.overview}</p>
          <p style={{color:"#94a3b8",fontSize:"13px",lineHeight:1.7,margin:"0 0 20px"}}>{info.description}</p>
          <DBlock title="🩺 주요 증상" items={info.symptoms}/>
          <DBlock title="🔬 주요 원인" items={info.causes}/>
          <DRow label="📋 진단 방법" value={info.diagnosis}/>
          <DRow label="💊 치료 방법" value={info.treatment}/>
          <div style={{display:"flex",gap:"10px",marginTop:"16px",flexWrap:"wrap"}}>
            <div style={{background:"rgba(56,189,248,0.1)",border:"1px solid rgba(56,189,248,0.25)",borderRadius:"20px",padding:"6px 14px",fontSize:"12px",color:"#7dd3fc"}}>🏥 {info.department}</div>
          </div>
          {info.warning&&<div style={{marginTop:"14px",background:"rgba(234,179,8,0.08)",border:"1px solid rgba(234,179,8,0.25)",borderRadius:"10px",padding:"10px 14px"}}><span style={{fontSize:"12px",color:"#fde047"}}>⚡ {info.warning}</span></div>}
          <p style={{color:"#334155",fontSize:"11px",marginTop:"16px",lineHeight:1.5}}>⚕️ 이 정보는 의학적 진단을 대체하지 않습니다.</p>
        </>)}
      </div>
    </div>
  );
}
function DBlock({title,items}){return(<div style={{marginBottom:"16px"}}><div style={{fontSize:"11px",color:"#64748b",fontWeight:700,letterSpacing:"1px",marginBottom:"8px"}}>{title}</div><div style={{display:"flex",flexDirection:"column",gap:"4px"}}>{(items||[]).map((s,i)=><div key={i} style={{fontSize:"13px",color:"#94a3b8",display:"flex",gap:"8px"}}><span style={{color:"#38bdf8"}}>•</span>{s}</div>)}</div></div>);}
function DRow({label,value}){return(<div style={{marginBottom:"12px"}}><div style={{fontSize:"11px",color:"#64748b",fontWeight:700,letterSpacing:"1px",marginBottom:"4px"}}>{label}</div><p style={{fontSize:"13px",color:"#94a3b8",margin:0,lineHeight:1.6}}>{value}</p></div>);}

// ── Main Component ────────────────────────────────────────────────
export default function SymptomChecker(){
  const [selected,setSelected]=useState(null);
  const [digit,setDigit]=useState(null);
  const [symptom,setSymptom]=useState(null);
  const [result,setResult]=useState(null);
  const [hovering,setHovering]=useState(null);
  const [step,setStep]=useState("body");
  const [diseaseModal,setDiseaseModal]=useState(null);
  const [showHospitalMap,setShowHospitalMap]=useState(false);

  const cp=selected?BODY_PARTS[selected]:null;
  const isDigit=cp?.isDigit;
  const digitType=cp?.digitType;

  const onBody=(key)=>{const p=BODY_PARTS[key];setSelected(key);setDigit(null);setSymptom(null);setResult(null);setStep(p.isDigit?"digit":"symptom");};
  const onDigit=(id)=>{setDigit(id);setStep("symptom");};
  const onSymptom=(s)=>{
    setSymptom(s.id);
    const cond=isDigit?DIGIT_CONDITIONS[digitType]?.[digit]?.[s.id]:CONDITIONS[selected]?.[s.id];
    setResult(cond||null);setStep("result");
  };
  const reset=()=>{setSelected(null);setDigit(null);setSymptom(null);setResult(null);setStep("body");};

  const urgency=result?URGENCY_CONFIG[result.urgency]:null;
  const curSymptoms=isDigit?DIGIT_SYMPTOMS[digitType]||[]:SYMPTOMS[selected]||[];
  const side=selected?.startsWith("left")?"left":"right";
  const digitLabel=()=>{if(!digit)return"";return (digitType==="finger"?FINGERS:TOES).find(x=>x.id===digit)?.label+(digitType==="finger"?"손가락":"발가락");};

  const Btn=({children,onClick})=><button onClick={onClick} style={{background:"rgba(56,189,248,0.05)",border:"1px solid rgba(56,189,248,0.2)",borderRadius:"12px",padding:"13px 18px",color:"#e2e8f0",fontSize:"14px",fontWeight:500,cursor:"pointer",textAlign:"left",transition:"all 0.15s",fontFamily:"inherit",width:"100%"}} onMouseEnter={e=>{e.currentTarget.style.background="rgba(56,189,248,0.15)";e.currentTarget.style.borderColor="#38bdf8";}} onMouseLeave={e=>{e.currentTarget.style.background="rgba(56,189,248,0.05)";e.currentTarget.style.borderColor="rgba(56,189,248,0.2)";}}>{children}</button>;

  return(
    <div style={{minHeight:"100vh",background:"linear-gradient(135deg,#0f172a 0%,#1e293b 50%,#0f172a 100%)",display:"flex",flexDirection:"column",alignItems:"center",padding:"24px 16px",fontFamily:"'Noto Sans KR','Apple SD Gothic Neo',sans-serif"}}>

      {diseaseModal&&<DiseaseModal name={diseaseModal} onClose={()=>setDiseaseModal(null)}/>}
      {showHospitalMap&&<HospitalMapModal result={result} onClose={()=>setShowHospitalMap(false)}/>}

      <div style={{textAlign:"center",marginBottom:"28px"}}>
        <div style={{fontSize:"11px",letterSpacing:"4px",color:"#38bdf8",textTransform:"uppercase",marginBottom:"8px",fontWeight:600}}>AI 증상 안내</div>
        <h1 style={{fontSize:"26px",fontWeight:800,color:"#f1f5f9",margin:0}}>내 몸 증상 체크</h1>
        <p style={{color:"#64748b",fontSize:"13px",marginTop:"6px"}}>아픈 부위를 눌러 증상을 선택하세요</p>
      </div>

      <div style={{display:"flex",gap:"28px",alignItems:"flex-start",flexWrap:"wrap",justifyContent:"center",width:"100%",maxWidth:"920px"}}>

        {/* Body Map */}
        <div style={{position:"relative"}}>
          <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:"24px",padding:"20px",backdropFilter:"blur(10px)"}}>
            <svg width="372" height="460" viewBox="0 0 372 460" style={{display:"block"}}>
              <defs><filter id="glow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
              <ellipse cx="186" cy="54" rx="32" ry="32" fill="#1e293b" stroke="#334155" strokeWidth="2"/>
              <rect x="148" y="88" width="76" height="16" rx="8" fill="#1e293b"/>
              <rect x="100" y="104" width="172" height="100" rx="16" fill="#1e293b" stroke="#334155" strokeWidth="1"/>
              <rect x="88" y="108" width="32" height="90" rx="16" fill="#1e293b" stroke="#334155" strokeWidth="1"/>
              <rect x="252" y="108" width="32" height="90" rx="16" fill="#1e293b" stroke="#334155" strokeWidth="1"/>
              <ellipse cx="107" cy="228" rx="26" ry="16" fill="#1e293b" stroke="#334155" strokeWidth="1"/>
              <ellipse cx="265" cy="228" rx="26" ry="16" fill="#1e293b" stroke="#334155" strokeWidth="1"/>
              <rect x="142" y="204" width="88" height="90" rx="12" fill="#1e293b" stroke="#334155" strokeWidth="1"/>
              <rect x="142" y="244" width="42" height="100" rx="14" fill="#1e293b" stroke="#334155" strokeWidth="1"/>
              <rect x="188" y="244" width="42" height="100" rx="14" fill="#1e293b" stroke="#334155" strokeWidth="1"/>
              <rect x="144" y="320" width="38" height="32" rx="10" fill="#1e293b" stroke="#334155" strokeWidth="1"/>
              <rect x="190" y="320" width="38" height="32" rx="10" fill="#1e293b" stroke="#334155" strokeWidth="1"/>
              <rect x="146" y="346" width="34" height="68" rx="12" fill="#1e293b" stroke="#334155" strokeWidth="1"/>
              <rect x="192" y="346" width="34" height="68" rx="12" fill="#1e293b" stroke="#334155" strokeWidth="1"/>
              <rect x="134" y="412" width="52" height="32" rx="14" fill="#1e293b" stroke="#334155" strokeWidth="1"/>
              <rect x="186" y="412" width="52" height="32" rx="14" fill="#1e293b" stroke="#334155" strokeWidth="1"/>
              {Object.entries(BODY_PARTS).map(([key,part])=>{
                const isSel=selected===key,isHov=hovering===key;
                return(<g key={key}>
                  <rect x={part.x} y={part.y} width={part.w} height={part.h} rx={part.rx}
                    fill={isSel?"rgba(56,189,248,0.3)":isHov?"rgba(56,189,248,0.15)":"rgba(56,189,248,0.05)"}
                    stroke={isSel?"#38bdf8":isHov?"rgba(56,189,248,0.6)":"rgba(56,189,248,0.2)"} strokeWidth={isSel?2:1}
                    style={{cursor:"pointer",transition:"all 0.15s"}} filter={isSel?"url(#glow)":undefined}
                    onMouseEnter={()=>setHovering(key)} onMouseLeave={()=>setHovering(null)} onClick={()=>onBody(key)}/>
                  {isHov&&<text x={part.x+part.w/2} y={part.y+part.h/2+4} textAnchor="middle" fill="#38bdf8" fontSize="8" fontWeight="700" style={{pointerEvents:"none",userSelect:"none"}}>{part.label}</text>}
                  {part.isDigit&&!isSel&&!isHov&&<text x={part.x+part.w/2} y={part.y+part.h/2+3} textAnchor="middle" fill="rgba(56,189,248,0.4)" fontSize="7" style={{pointerEvents:"none"}}>{part.digitType==="finger"?"손가락":"발가락"}</text>}
                </g>);
              })}
              {selected&&BODY_PARTS[selected]&&<rect x={BODY_PARTS[selected].x-3} y={BODY_PARTS[selected].y-3} width={BODY_PARTS[selected].w+6} height={BODY_PARTS[selected].h+6} rx={BODY_PARTS[selected].rx+3} fill="none" stroke="#38bdf8" strokeWidth="1" opacity="0.4" style={{animation:"pulse 1.5s ease-in-out infinite"}}/>}
            </svg>
          </div>
          {hovering&&<div style={{position:"absolute",bottom:"-32px",left:"50%",transform:"translateX(-50%)",background:"#0f172a",border:"1px solid #334155",padding:"4px 12px",borderRadius:"20px",fontSize:"12px",color:"#94a3b8",whiteSpace:"nowrap"}}>{BODY_PARTS[hovering].label} 클릭</div>}
        </div>

        {/* Right Panel */}
        <div style={{flex:1,minWidth:"280px",maxWidth:"420px"}}>

          {step==="body"&&(
            <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:"20px",padding:"28px",textAlign:"center"}}>
              <div style={{fontSize:"48px",marginBottom:"16px"}}>👆</div>
              <h2 style={{color:"#f1f5f9",fontSize:"18px",fontWeight:700,margin:"0 0 8px"}}>아픈 부위를 선택하세요</h2>
              <p style={{color:"#64748b",fontSize:"13px",lineHeight:1.6,margin:"0 0 20px"}}>왼쪽 인체 모형에서 통증이 있는 부위를 눌러주세요<br/><span style={{color:"#38bdf8"}}>손·발 부위는 손가락·발가락도 선택 가능해요!</span></p>
              <div style={{display:"flex",flexWrap:"wrap",gap:"8px",justifyContent:"center"}}>
                {Object.entries(URGENCY_CONFIG).map(([k,c])=><span key={k} style={{fontSize:"11px",color:c.color,background:c.bg,border:`1px solid ${c.border}`,padding:"3px 10px",borderRadius:"20px"}}>{c.label}</span>)}
              </div>
            </div>
          )}

          {step==="digit"&&isDigit&&(
            <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:"20px",padding:"24px"}}>
              <button onClick={reset} style={{background:"none",border:"none",color:"#64748b",cursor:"pointer",fontSize:"13px",padding:"0 0 14px"}}>← 다시 선택</button>
              <h2 style={{color:"#f1f5f9",fontSize:"17px",fontWeight:700,margin:"0 0 4px"}}>{cp.label}</h2>
              <p style={{color:"#64748b",fontSize:"13px",margin:"0 0 16px"}}>어느 {digitType==="finger"?"손가락":"발가락"}인가요?</p>
              <div style={{marginBottom:"16px"}}>{digitType==="finger"?<HandDiagram selected={digit} onSelect={onDigit} side={side}/>:<FootDiagram selected={digit} onSelect={onDigit} side={side}/>}</div>
              <div style={{display:"flex",gap:"8px",flexWrap:"wrap",justifyContent:"center"}}>
                {(digitType==="finger"?FINGERS:TOES).map(d=>(
                  <button key={d.id} onClick={()=>onDigit(d.id)} style={{background:digit===d.id?"rgba(56,189,248,0.2)":"rgba(56,189,248,0.05)",border:`1px solid ${digit===d.id?"#38bdf8":"rgba(56,189,248,0.2)"}`,borderRadius:"20px",padding:"8px 16px",fontSize:"13px",color:digit===d.id?"#38bdf8":"#e2e8f0",cursor:"pointer",fontFamily:"inherit"}}
                    onMouseEnter={e=>e.currentTarget.style.background="rgba(56,189,248,0.15)"} onMouseLeave={e=>e.currentTarget.style.background=digit===d.id?"rgba(56,189,248,0.2)":"rgba(56,189,248,0.05)"}>{d.label}</button>
                ))}
              </div>
            </div>
          )}

          {step==="symptom"&&selected&&(
            <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:"20px",padding:"24px"}}>
              <button onClick={()=>isDigit?setStep("digit"):reset()} style={{background:"none",border:"none",color:"#64748b",cursor:"pointer",fontSize:"13px",padding:"0 0 14px"}}>← 뒤로</button>
              <h2 style={{color:"#f1f5f9",fontSize:"17px",fontWeight:700,margin:"0 0 2px"}}>{isDigit?digitLabel():cp.label}</h2>
              <p style={{color:"#64748b",fontSize:"13px",margin:"0 0 18px"}}>어떤 느낌인가요?</p>
              <div style={{display:"flex",flexDirection:"column",gap:"10px"}}>
                {curSymptoms.map(s=><Btn key={s.id} onClick={()=>onSymptom(s)}>{s.label}</Btn>)}
              </div>
            </div>
          )}

          {step==="result"&&result&&urgency&&(
            <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:"20px",padding:"24px"}}>
              <button onClick={()=>setStep("symptom")} style={{background:"none",border:"none",color:"#64748b",cursor:"pointer",fontSize:"13px",padding:"0 0 14px"}}>← 증상 다시 선택</button>
              <div style={{display:"inline-flex",alignItems:"center",gap:"6px",background:urgency.bg,border:`1px solid ${urgency.border}`,borderRadius:"20px",padding:"4px 12px",marginBottom:"14px"}}>
                <span style={{fontSize:"12px",fontWeight:700,color:urgency.color}}>{urgency.label}</span>
                <span style={{fontSize:"11px",color:urgency.color}}>{urgency.text}</span>
              </div>
              <h2 style={{color:"#f1f5f9",fontSize:"16px",fontWeight:800,margin:"0 0 10px"}}>{result.title}</h2>
              <p style={{color:"#94a3b8",fontSize:"13px",lineHeight:1.7,margin:"0 0 18px"}}>{result.description}</p>

              {/* 병명 클릭 */}
              <div style={{background:"rgba(255,255,255,0.04)",borderRadius:"12px",padding:"12px",marginBottom:"14px"}}>
                <div style={{fontSize:"11px",color:"#64748b",fontWeight:600,letterSpacing:"1px",marginBottom:"4px"}}>의심 가능한 원인</div>
                <div style={{fontSize:"11px",color:"#38bdf8",marginBottom:"10px",opacity:0.8}}>👆 병명을 누르면 자세한 설명을 볼 수 있어요</div>
                <div style={{display:"flex",flexWrap:"wrap",gap:"8px"}}>
                  {result.conditions.map(c=>(
                    <button key={c} onClick={()=>setDiseaseModal(c)} style={{background:"rgba(56,189,248,0.1)",border:"1px solid rgba(56,189,248,0.25)",borderRadius:"8px",padding:"6px 12px",fontSize:"12px",color:"#7dd3fc",cursor:"pointer",fontFamily:"inherit",transition:"all 0.15s",display:"flex",alignItems:"center",gap:"4px"}}
                      onMouseEnter={e=>{e.currentTarget.style.background="rgba(56,189,248,0.25)";e.currentTarget.style.transform="translateY(-1px)";}} onMouseLeave={e=>{e.currentTarget.style.background="rgba(56,189,248,0.1)";e.currentTarget.style.transform="translateY(0)";}}>
                      {c} <span style={{fontSize:"10px",opacity:0.7}}>→</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 관리 팁 */}
              <div style={{background:result.urgency==="emergency"?"rgba(239,68,68,0.1)":"rgba(56,189,248,0.05)",border:`1px solid ${result.urgency==="emergency"?"rgba(239,68,68,0.3)":"rgba(56,189,248,0.15)"}`,borderRadius:"12px",padding:"12px 14px",marginBottom:"14px"}}>
                <div style={{fontSize:"11px",color:"#64748b",fontWeight:600,marginBottom:"4px"}}>💡 관리 팁</div>
                <div style={{fontSize:"13px",color:result.urgency==="emergency"?"#fca5a5":"#94a3b8",lineHeight:1.6}}>{result.tip}</div>
              </div>

              {/* 병원 찾기 버튼 */}
              <button onClick={()=>setShowHospitalMap(true)} style={{width:"100%",background:result.urgency==="emergency"?"linear-gradient(135deg,#dc2626,#ef4444)":"linear-gradient(135deg,#0369a1,#0ea5e9)",border:"none",borderRadius:"12px",padding:"14px",color:"white",fontSize:"14px",fontWeight:700,cursor:"pointer",fontFamily:"inherit",marginBottom:"10px",display:"flex",alignItems:"center",justifyContent:"center",gap:"8px"}}>
                {result.urgency==="emergency"?"🚨 응급 병원 바로 찾기":"📍 근처 병원 지도로 보기"}
              </button>

              <div style={{padding:"10px 12px",background:"rgba(255,255,255,0.02)",borderRadius:"10px",marginBottom:"14px"}}>
                <p style={{color:"#475569",fontSize:"11px",margin:0,lineHeight:1.6}}>⚕️ 이 정보는 의학적 진단을 대체하지 않습니다. 증상이 지속되면 반드시 전문의 진료를 받으세요.</p>
              </div>
              <button onClick={reset} style={{width:"100%",background:"rgba(255,255,255,0.06)",border:"1px solid rgba(255,255,255,0.1)",borderRadius:"12px",padding:"13px",color:"#94a3b8",fontSize:"13px",fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>다른 부위 확인하기</button>
            </div>
          )}
        </div>
      </div>
      <style>{`@keyframes pulse{0%,100%{opacity:.5}50%{opacity:1}}`}</style>
    </div>
  );
}
