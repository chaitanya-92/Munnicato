#import <Foundation/Foundation.h>
#import <AVFoundation/AVFoundation.h>
#import <dispatch/dispatch.h>
// Called on a blocking worker, never on the AppKit main thread.
// Native TCC authorization remains under the user's control.
int munnicato_media_status(int camera) {
    @autoreleasepool {
        return (int)[AVCaptureDevice authorizationStatusForMediaType:camera ? AVMediaTypeVideo : AVMediaTypeAudio];
    }
}
int munnicato_request_media(int camera) {
    @autoreleasepool {
        AVMediaType type = camera ? AVMediaTypeVideo : AVMediaTypeAudio;
        AVAuthorizationStatus status = [AVCaptureDevice authorizationStatusForMediaType:type];
        if (status != AVAuthorizationStatusNotDetermined) return (int)status;
        dispatch_semaphore_t semaphore = dispatch_semaphore_create(0);
        [AVCaptureDevice requestAccessForMediaType:type completionHandler:^(BOOL granted) {
            (void)granted;
            dispatch_semaphore_signal(semaphore);
        }];
        if (dispatch_semaphore_wait(semaphore, dispatch_time(DISPATCH_TIME_NOW, 120LL * NSEC_PER_SEC)) != 0) return -1;
        return (int)[AVCaptureDevice authorizationStatusForMediaType:type];
    }
}
