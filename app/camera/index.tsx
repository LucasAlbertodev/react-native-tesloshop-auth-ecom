import { useRef, useState } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  TouchableOpacityProps,
  View,
  StyleProp,
  ViewStyle,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';
import * as ImagePicker from 'expo-image-picker';

import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '@/presentation/theme/components/ThemedText';
import { useThemeColor } from '@/presentation/theme/hooks/useThemeColor';
import { useCameraStore } from '@/presentation/store/useCameraStore';

interface RoundButtonProps extends TouchableOpacityProps {
  size: number;
  icon: keyof typeof Ionicons.glyphMap;
  iconSize: number;
  style?: StyleProp<ViewStyle>;
}

export default function CameraScreen() {
  const {addSelectedImages} = useCameraStore();

  const [facing, setFacing] = useState<CameraType>('back');
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [mediarPermission, requestMediaPermission] = MediaLibrary.usePermissions();
  const [selectedImage, setSelectedImage] = useState<string>();

  const cameraViewRef = useRef<CameraView>(null);

  const onRequestPermission = async() => {
    try {
      const {status: cameraPermissionStatus} =await requestCameraPermission();
      if(cameraPermissionStatus !== 'granted'){
        Alert.alert('Error', 'Necesitamos permisos a la camara para tomar fotos')
        return;
      }
      const {status: mediaPermissionStatus} =await requestMediaPermission();
      if(mediaPermissionStatus !== 'granted'){
        Alert.alert('Error', 'Necesitamos permisos a la galeria para tomar fotos')
        return;
      }
    } catch (error) {
      console.log(error);
      Alert.alert('Error', 'no se pudo obtener los permisos');
    }
  }

  const { width, height } = useWindowDimensions();

  const buttonSize = Math.min(width, height) * 0.15;
  const iconSize = buttonSize * 0.5;

  if (!cameraPermission) {
    // Camera permissions are still loading.
    return <View />;
  }

  if (!cameraPermission.granted) {
    // Camera permissions are not granted yet.
    return (
      <View
        style={{
          ...styles.container,
          paddingHorizontal: width * 0.05,
        }}
      >
        <Text style={styles.message}>
          We need your permission to show the camera & galery
        </Text>
        <TouchableOpacity onPress={onRequestPermission}>
          <ThemedText type="title">Solicitar permisos</ThemedText>
        </TouchableOpacity>
      </View>
    );
  }

  const onShutterButtonPress = async () => {
    if (!cameraViewRef.current) return;
    const picture = await cameraViewRef.current.takePictureAsync({
      quality: 0.7,
    });
    console.log(picture);
    if (!picture?.uri) return;
    setSelectedImage(picture.uri);
    //TODO:guardar imagen
  };

  const onReturnCancel = () => {
    //TODO: limpiar estado
    router.dismiss();
  };

  const OnPickImages = async() => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes:ImagePicker.MediaTypeOptions.Images,
      quality:0.5,
      aspect:[4,3,],
      //allowsEditing:true,
      allowsMultipleSelection:true,
      selectionLimit:5
    });

    if(result.canceled)return;

    //console.log(result.assets);
    result.assets.forEach(asset=> {
      addSelectedImages(asset.uri);
    })

    router.dismiss();
    //addSelectedImages()

  }

  function toggleCameraFacing() {
    setFacing((current) => (current === 'back' ? 'front' : 'back'));
  }
  const OnPictureAccepted = async() => {
    if(!selectedImage) return;

    await MediaLibrary.createAssetAsync(selectedImage);

    addSelectedImages(selectedImage);
    router.dismiss();
  };

  const OnCanceledButton = () => {
    setSelectedImage(undefined);
  }

  if (selectedImage) {
    return (
      <View style={styles.container}>
        <Image source={{ uri: selectedImage }} style={styles.camera} />
        <ConfirmImageButton
          onPress={OnPictureAccepted}
          style={[
            styles.shutterButton,
            {
              width: buttonSize * 1.3,
              height: buttonSize * 1.3,
              borderRadius: (buttonSize * 1.3) / 2,
              position: 'absolute',
              bottom: height * 0.05,
              left: width / 2 - (buttonSize * 1.3) / 2,
            },
          ]}
        />

        <RoundButton
          size={buttonSize}
          icon="close-outline"
          iconSize={iconSize}
          onPress={OnCanceledButton}
          style={{
            position: 'absolute',
            bottom: height * 0.05,
            right: width * 0.1,
          }}
        />

        <RoundButton
          size={buttonSize}
          icon="arrow-back-outline"
          iconSize={iconSize}
          onPress={onReturnCancel}
          style={{
            position: 'absolute',
            top: height * 0.05,
            left: width * 0.05,
          }}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView ref={cameraViewRef} style={styles.camera} facing={facing}>
        <ShutterButton
          onPress={onShutterButtonPress}
          style={[
            styles.shutterButton,
            {
              width: buttonSize * 1.3,
              height: buttonSize * 1.3,
              borderRadius: (buttonSize * 1.3) / 2,
              position: 'absolute',
              bottom: height * 0.05,
              left: width / 2 - (buttonSize * 1.3) / 2,
            },
          ]}
        />

        <RoundButton
          size={buttonSize}
          icon="images-outline"
          iconSize={iconSize}
          onPress={OnPickImages}
          style={{
            position: 'absolute',
            bottom: height * 0.05,
            left: width * 0.1,
          }}
        />

        <RoundButton
          size={buttonSize}
          icon="camera-reverse-outline"
          iconSize={iconSize}
          onPress={toggleCameraFacing}
          style={{
            position: 'absolute',
            bottom: height * 0.05,
            right: width * 0.1,
          }}
        />

        <RoundButton
          size={buttonSize}
          icon="arrow-back-outline"
          iconSize={iconSize}
          onPress={onReturnCancel}
          style={{
            position: 'absolute',
            top: height * 0.05,
            left: width * 0.05,
          }}
        />
      </CameraView>
    </View>
  );
}

//custon components
const ShutterButton = ({ onPress = () => {}, ...rest }) => {
  return <TouchableOpacity onPress={onPress} {...rest}></TouchableOpacity>;
};

const ConfirmImageButton = ({ onPress = () => {}, ...rest }) => {
  const primaryColor = useThemeColor({}, 'primary');
  return (
    <TouchableOpacity onPress={onPress} {...rest}>
      <Ionicons name="checkmark-outline" size={30} color={primaryColor} style={{alignContent:'center', alignItems:'center', padding:15, left:3, top:3}} />
    </TouchableOpacity>
  );
};

const ReturnCancelButton = ({ onPress = () => {} }) => {
  return (
    <TouchableOpacity onPress={onPress}>
      <Ionicons
        name="arrow-back-outline"
        size={30}
        color="white"
        style={styles.returnCancelButton}
      />
    </TouchableOpacity>
  );
};

const RoundButton = ({
  size,
  icon,
  iconSize,
  onPress,
  style,
}: RoundButtonProps) => (
  <TouchableOpacity
    onPress={onPress}
    style={[
      {
        width: size,
        height: size,
        borderRadius: size / 2,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(23, 32, 42, 0.8)',
      },
      style,
    ]}
  >
    <Ionicons name={icon} size={iconSize} color="white" />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'black',
  },
  message: {
    textAlign: 'center',
    paddingBottom: 10,
  },
  camera: {
    flex: 1,
  },
  buttonContainer: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'transparent',
    margin: 64,
  },
  button: {
    flex: 1,
    alignSelf: 'flex-end',
    alignItems: 'center',
  },
  text: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },

  shutterButton: {
    borderWidth: 4,
    borderColor: 'white',
    backgroundColor: 'white',
  },

  returnCancelButton: {
    width: 50,
    height: 50,
    borderRadius: 32,
    backgroundColor: '#17202A',
    position: 'absolute',
    top: 40,
    left: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
