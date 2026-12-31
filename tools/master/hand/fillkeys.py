# When the shapes of full.py are on: for each joint [bend in degrees, strength]; the strengths of the joints are multiplied.
TH=[27.1,35.3,43.4,54.3];_x=lambda *k:[list(q) for q in k]        # bend of thumb_03 at 50, 65, 80, 100 %
# strength = product over the joints. The further joints keep the shapes at 0 in relaxed, open, thumbs up, pistol and in every grip
KEYS={'fill_50':{'thumb_03':_x((15,0),(22,1),(TH[0],1),(TH[1],0)),'index_01':_x((20.5,0),(44.5,1)),'index_02':_x((69,1),(72.2,0)),'thumb_01':_x((9.6,1),(12.4,0))},
 'fill_65':{'thumb_03':_x((TH[0],0),(TH[1],1),(TH[2],0)),'index_01':_x((30,0),(44,1)),'thumb_02':_x((8,0),(14,1))},
 'fill_80':{'thumb_03':_x((TH[1],0),(TH[2],1),(TH[3],0)),'index_01':_x((30,0),(44,1)),'thumb_02':_x((8,0),(14,1))},
 'fill_fist':{'thumb_03':_x((TH[2],0),(TH[3],1)),'index_02':_x((78,0),(90,1))},
 'fill_point':{'thumb_03':_x((30,0),(47,1)),'middle_02':_x((88,0),(103,1)),'index_01':_x((10,1),(50,0))}}
