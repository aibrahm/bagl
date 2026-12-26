(** Immutable, little-endian state vectors for small circuit simulations. *)
type state = { n : int; re : float array; im : float array }

let max_qubits = 12
let operations = [
  "qreg",1; "qh",2; "qx",2; "qy",2; "qz",2; "qs",2; "qt",2;
  "qcx",3; "qcz",3; "qrx",3; "qry",3; "qrz",3;
  "qprobs",1; "qstate",1; "qexpect",2; "qcounts",3
]
let arity op = List.assoc op operations
let check b msg = if not b then invalid_arg msg
let init n =
  check (n >= 1 && n <= max_qubits) "qreg requires 1 to 12 qubits";
  let re = Array.make (1 lsl n) 0. in
  re.(0) <- 1.;
  {n; re; im=Array.make (1 lsl n) 0.}

let gate op s target control theta =
  check (target >= 0 && target < s.n) "Wire outside register";
  check (control >= -1 && control < s.n && control <> target) "Invalid control wire";
  check (Float.is_finite theta) "Gate angle must be finite";
  let re = Array.copy s.re and im = Array.copy s.im in
  let mask = 1 lsl target in
  let k = sqrt 0.5 and c = cos (theta /. 2.) and t = sin (theta /. 2.) in
  let pair i j =
    let a = re.(i) and b = im.(i) and x = re.(j) and y = im.(j) in
    let put u v w z = re.(i)<-u; im.(i)<-v; re.(j)<-w; im.(j)<-z in
    match op with
    | "qh" -> put (k*.(a+.x)) (k*.(b+.y)) (k*.(a-.x)) (k*.(b-.y))
    | "qx" | "qcx" -> put x y a b
    | "qy" -> put y (-.x) (-.b) a
    | "qz" | "qcz" -> put a b (-.x) (-.y)
    | "qs" -> put a b (-.y) x
    | "qt" -> put a b (k*.(x-.y)) (k*.(x+.y))
    | "qrx" -> put (c*.a+.t*.y) (c*.b-.t*.x) (c*.x+.t*.b) (c*.y-.t*.a)
    | "qry" -> put (c*.a-.t*.x) (c*.b-.t*.y) (c*.x+.t*.a) (c*.y+.t*.b)
    | "qrz" -> put (c*.a+.t*.b) (c*.b-.t*.a) (c*.x-.t*.y) (c*.y+.t*.x)
    | _ -> invalid_arg "Unknown quantum gate"
  in
  for i=0 to Array.length re - 1 do
    if i land mask = 0 && (control < 0 || i land (1 lsl control) <> 0)
    then pair i (i lor mask)
  done;
  {n=s.n;re;im}

let probabilities s = Array.mapi (fun i a -> a*.a +. s.im.(i)*.s.im.(i)) s.re
let valid_word n word =
  String.length word = n && String.for_all (fun c -> String.contains "IXYZ" c) word

(** Each Pauli string permutes basis states and multiplies by a power of i. *)
let expect s word =
  check (valid_word s.n word) "Use one I, X, Y or Z per wire";
  let sum = ref 0. in
  Array.iteri (fun i a ->
    let j = ref i and phase = ref 0 in
    String.iteri (fun p op ->
      let mask = 1 lsl (s.n-1-p) in
      if op='X' || op='Y' then j := !j lxor mask;
      if op='Y' then incr phase;
      if (op='Y' || op='Z') && i land mask <> 0 then phase := !phase + 2
    ) word;
    let b=s.im.(i) in
    let x,y = match !phase mod 4 with
      | 0 -> a,b | 1 -> -.b,a | 2 -> -.a,-.b | _ -> b,-.a in
    sum := !sum +. s.re.(!j)*.x +. s.im.(!j)*.y
  ) s.re;
  !sum

(** Repeated, independent preparations. Sampling leaves the input intact. *)
let counts s shots seed =
  check (shots>0 && shots<=1_000_000) "Use 1 to 1000000 shots";
  let rng=Random.State.make [|seed|] and cdf=probabilities s in
  let n=Array.length cdf in
  for i=1 to n-1 do cdf.(i)<-cdf.(i)+.cdf.(i-1) done;
  let bins=Array.make n 0. in
  for _=1 to shots do
    let draw=Random.State.float rng cdf.(n-1) in
    let rec find lo hi =
      if lo=hi then lo else
      let mid=(lo+hi)/2 in
      if draw < cdf.(mid) then find lo mid else find (mid+1) hi
    in
    let i=find 0 (n-1) in bins.(i)<-bins.(i)+.1.
  done;
  bins
