use rust_embed::RustEmbed;
use tiny_http::{Server,Response,Header,StatusCode};
#[derive(RustEmbed)]
#[folder = "web/dist/"]
struct Assets;
fn main(){
 let server=Server::http("127.0.0.1:0").expect("Cannot start loopback server");
 let port=server.server_addr().to_ip().unwrap().port();
 let url=format!("http://127.0.0.1:{port}/");
 println!("PageView — {url}\nClose this window to stop PageView.");
 if webbrowser::open(&url).is_err(){println!("Open the address in your browser.");}
 for req in server.incoming_requests(){
  if req.method()!=&tiny_http::Method::Get && req.method()!=&tiny_http::Method::Head {let _=req.respond(Response::empty(StatusCode(405)));continue;}
  let host=req.headers().iter().find(|h|h.field.equiv("Host")).map(|h|h.value.as_str());
  let expected=format!("127.0.0.1:{port}");
  if host!=Some(expected.as_str()){let _=req.respond(Response::empty(StatusCode(403)));continue;}
  let name=req.url().split('?').next().unwrap_or("/").trim_start_matches('/');
  let name=if name.is_empty(){"index.html"}else{name};
  if let Some(asset)=Assets::get(name){
   let mime=mime_guess::from_path(name).first_or_octet_stream().to_string();
   let data=if req.method()==&tiny_http::Method::Head{Vec::new()}else{asset.data.into_owned()};
   let r=Response::from_data(data).with_header(Header::from_bytes("Content-Type",mime).unwrap()).with_header(Header::from_bytes("X-Content-Type-Options","nosniff").unwrap());
   let _=req.respond(r);
  }else{let _=req.respond(Response::empty(StatusCode(404)));}
 }
}
