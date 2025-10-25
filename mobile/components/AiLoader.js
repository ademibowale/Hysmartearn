import React from 'react';
import { View, Animated, Text } from 'react-native';

export default function AiLoader(){ 
  const anim = React.useRef(new Animated.Value(0)).current;
  React.useEffect(()=>{
    Animated.loop(Animated.timing(anim,{ toValue:1, duration:2000, useNativeDriver:false})).start();
  },[]);
  const width = anim.interpolate({ inputRange:[0,0.5,1], outputRange:[0,80,0] });
  return (
    <View style={{flexDirection:'row',alignItems:'center',gap:8}}>
      <View style={{width:120,height:8,backgroundColor:'rgba(255,255,255,0.06)',borderRadius:8,overflow:'hidden'}}>
        <Animated.View style={{position:'absolute',left:0,top:0,bottom:0,width,backgroundColor:'#D4AF37'}} />
      </View>
      <Text style={{color:'#9f9f9f'}}>Generating AI insights...</Text>
    </View>
  );
}
